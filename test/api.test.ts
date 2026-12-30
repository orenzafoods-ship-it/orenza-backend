import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'

const dir = mkdtempSync(join(tmpdir(), 'orenza-'))
Object.assign(process.env, { DATA_DIR: dir, JWT_SECRET: 'x'.repeat(32), ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'correct-horse-1' })
delete process.env.CLOUDINARY_URL
const { app } = await import('../src/app.ts')
const { db } = await import('../src/db/index.ts')
const server = app.listen(0)
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
after(() => { server.close(); db.close(); rmSync(dir, { recursive: true }) })

let cookie = ''
const call = (path: string, method = 'GET', body?: unknown) =>
  fetch(base + path, { method, headers: { cookie, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
const upload = (bytes: Uint8Array<ArrayBuffer>) => {
  const form = new FormData()
  form.set('image', new Blob([bytes], { type: 'image/png' }), 'x.png')
  return fetch(`${base}/api/uploads`, { method: 'POST', headers: { cookie }, body: form })
}

test('writes and drafts need a login', async () => {
  for (const [path, method] of [['/api/products', 'POST'], ['/api/products/1', 'PUT'], ['/api/banners/1', 'DELETE'], ['/api/settings', 'PUT'], ['/api/banners/order', 'PUT'], ['/api/uploads', 'POST'], ['/api/products?all=1', 'GET'], ['/api/settings/fields', 'GET']])
    assert.equal((await call(path, method, method === 'GET' ? undefined : {})).status, 401, path)
  cookie = 'orenza_admin=eyJhbGciOiJub25lIn0.eyJyb2xlIjoiYWRtaW4ifQ.'
  assert.equal((await call('/api/products?all=1')).status, 401, 'unsigned token')
  cookie = ''
})

test('admin can edit, and unpublished rows stay private', async () => {
  const res = await call('/api/auth/login', 'POST', { email: 'A@b.co', password: 'correct-horse-1' })
  cookie = res.headers.getSetCookie()[0].split(';')[0]
  const [{ id, ...first }] = await (await call('/api/products')).json()
  assert.equal((await call(`/api/products/${id}`, 'PUT', { ...first, published: false })).status, 200)
  assert.equal((await (await call('/api/products')).json()).length, 2)
  assert.equal((await (await call('/api/products?all=1')).json()).length, 3)
  const made = await (await call('/api/products', 'POST', { ...first, name: 'New' })).json()
  assert.equal(made.published, true)
  assert.equal((await call(`/api/products/${made.id}`, 'DELETE')).status, 204)
})

test('order can be changed and new rows go last', async () => {
  const ids = (await (await call('/api/products?all=1')).json()).map((p: { id: number }) => p.id)
  assert.equal((await call('/api/products/order', 'PUT', ids.toReversed())).status, 200)
  assert.deepEqual((await (await call('/api/products?all=1')).json()).map((p: { id: number }) => p.id), ids.toReversed())
  assert.equal((await call('/api/products/order', 'PUT', { a: 1 })).status, 400)
  const { id, ...row } = (await (await call('/api/banners')).json())[0]
  const made = await (await call('/api/banners', 'POST', row)).json()
  assert.equal((await (await call('/api/banners')).json()).at(-1).id, made.id)
})

test('a slide needs a desktop image; copy and the mobile image are optional', async () => {
  const slide = { placement: 'home', title: '', body: '', image: '/uploads/range.png', imageAlt: '', ctaLabel: '', ctaHref: '', published: true }
  const res = await call('/api/banners', 'POST', { ...slide, image: '' })
  assert.deepEqual([res.status, (await res.json()).fields.image], [400, 'Add a desktop image'])
  const made = await (await call('/api/banners', 'POST', slide)).json()
  assert.equal(made.mobileImage, '')
  assert.equal((await (await call(`/api/banners/${made.id}`, 'PUT', { ...slide, mobileImage: '/uploads/logo.png' })).json()).mobileImage, '/uploads/logo.png')
  assert.equal((await (await call(`/api/banners/${made.id}`, 'PUT', slide)).json()).mobileImage, '/uploads/logo.png', 'left alone when not sent')
  assert.equal((await call(`/api/banners/${made.id}`, 'PUT', { ...slide, mobileImage: 'https://evil.test/a.png' })).status, 400)
})

test('bad input is refused', async () => {
  const [{ id, ...b }] = await (await call('/api/banners')).json()
  for (const bad of [{ ctaHref: 'javascript:alert(1)' }, { ctaHref: '//evil.test' }, { image: 'https://evil.test/a.png' }, { placement: 'nope' }])
    assert.equal((await call(`/api/banners/${id}`, 'PUT', { ...b, ...bad })).status, 400, JSON.stringify(bad))
  for (const bad of [{ nope: 'x' }, { navHome: 'not editable' }, { whatsapp: '12' }, { sliderAuto: 'maybe' }, { sliderSeconds: '0' }, { email: 'x' }]) assert.equal((await call('/api/settings', 'PUT', bad)).status, 400)
  const ok = await call('/api/settings', 'PUT', { sliderSeconds: '1', whatsapp: '+91 98765 43210' })
  assert.equal((await ok.json()).whatsapp, '+91 98765 43210')
})

test('uploads are checked by content', async () => {
  assert.equal((await upload(new TextEncoder().encode('<svg onload=alert(1)>'))).status, 400)
  const good = await upload(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  assert.equal(good.status, 201)
  assert.equal((await fetch(base + (await good.json()).url)).status, 200)
})

test('login locks after repeated failures', async () => {
  for (let i = 0; i < 8; i++) assert.equal((await call('/api/auth/login', 'POST', { email: 'a@b.co', password: 'no' })).status, 401)
  assert.equal((await call('/api/auth/login', 'POST', { email: 'a@b.co', password: 'correct-horse-1' })).status, 429)
})
