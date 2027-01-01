import assert from 'node:assert/strict'
import { readdirSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server-core'

Object.assign(process.env, { JWT_SECRET: 'x'.repeat(32), ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'correct-horse-1', MONGODB_URI: 'mongodb://unused/orenza' })
for (const key of Object.keys(process.env)) if (/^(CLOUDINARY_|RENDER$)/.test(key)) delete process.env[key]
const { app } = await import('../src/app.ts')
const { uploadsDir } = await import('../src/middleware/upload.ts')
const { connect, disconnect } = await import('../src/db/index.ts')
const { seed } = await import('../src/db/seed.ts')
// A throwaway database, never the one in MONGODB_URI.
const mongo = await MongoMemoryServer.create()
await connect(mongo.getUri('orenza-test'))
assert.deepEqual(await seed(), { banners: 10, products: 3, settings: 1 })
const files = () => { try { return readdirSync(uploadsDir) } catch { return [] } }
const before = new Set(files())
const server = app.listen(0)
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
after(async () => { server.close(); await disconnect(); await mongo.stop(); for (const f of files()) if (!before.has(f)) rmSync(join(uploadsDir, f)) })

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

test('slides: either image is enough, text is optional, and the old field name still works', async () => {
  const send = async (path: string, method: string, body: object) => { const r = await call(path, method, body); return [r.status, await r.json()] }
  const slide = { placement: 'home', published: true }
  const [none, err] = await send('/api/banners', 'POST', slide)
  assert.deepEqual([none, err.fields.desktopImage], [400, 'Add a desktop or mobile image'])
  const [made, a] = await send('/api/banners', 'POST', { ...slide, mobileImage: '/uploads/logo.png' })
  assert.deepEqual([made, a.desktopImage, a.image, a.mobileImage, a.title], [201, '', '', '/uploads/logo.png', ''])
  const url = `/api/banners/${a.id}`
  const [, b] = await send(url, 'PUT', { ...slide, title: 'Kept', image: '/uploads/range.png' })
  assert.deepEqual([b.desktopImage, b.mobileImage], ['/uploads/range.png', '/uploads/logo.png'], 'old name')
  // The admin sends back everything it was given, so both names arrive and the new one has to win.
  const { id, ...rest } = b
  const [, c] = await send(url, 'PUT', { ...rest, title: undefined, desktopImage: '/uploads/kunafa-pack.png' })
  assert.deepEqual([c.desktopImage, c.image, c.title], ['/uploads/kunafa-pack.png', '/uploads/kunafa-pack.png', 'Kept'])
  assert.equal((await call(url, 'PUT', { ...slide, desktopImage: 'https://evil.test/a.png' })).status, 400)
  assert.deepEqual(await (await fetch(`${base}/api/health`)).json(), { ok: true })
})

test('a new site starts with the Orenza contact details', async () => {
  const { email, phone, address } = await (await call('/api/settings')).json()
  assert.deepEqual([email, phone, address], ['info@orenzafoods.com', '+91 90722 98727', 'Mannathuparamba, Edayur, Valanchery, Malappuram - 676552'])
})

test('ids and seeding behave as before', async () => {
  const list = async (path: string) => (await call(`/api/${path}?all=1`)).json()
  const [banner] = await list('banners')
  assert.deepEqual(Object.keys(banner), ['id', 'placement', 'title', 'body', 'image', 'imageAlt', 'ctaLabel', 'ctaHref', 'sort', 'published', 'mobileImage', 'desktopImage'])
  const [{ id, ...product }] = await list('products')
  for (const bad of ['9999', 'abc']) assert.equal((await call(`/api/products/${bad}`, 'PUT', product)).status, 404, bad)
  assert.equal((await call('/api/products/abc', 'DELETE')).status, 204)
  assert.equal((await call('/api/products/order', 'PUT', [])).status, 200)
  assert.equal((await call('/api/settings', 'PUT', {})).status, 200)
  const made = await Promise.all([1, 2, 3].map(async (n) => (await call('/api/products', 'POST', { ...product, name: `P${n}` })).json()))
  assert.equal(new Set(made.map((p) => p.id)).size, 3, 'creates at the same moment get different ids')
  for (const p of made) await call(`/api/products/${p.id}`, 'DELETE')
  const now = await list('products')
  assert.deepEqual(await seed(), { banners: 0, products: 0, settings: 0 })
  assert.deepEqual(await list('products'), now)
  assert.equal((await fetch(`${base}/uploads/range.png`)).status, 200, 'starting images are served')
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
  const text = (t: string) => new TextEncoder().encode(t)
  assert.match((await (await upload(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).json()).url, /^\/uploads\/[\w-]+\.jpg$/)
  assert.match((await (await upload(text('RIFF0000WEBPVP8 '))).json()).url, /^\/uploads\/[\w-]+\.webp$/)
  const jpg = (size: number) => { const b = new Uint8Array(size); b.set([0xff, 0xd8, 0xff]); return b }
  assert.equal((await upload(jpg(8 * 1024 * 1024))).status, 201)
  const big = await upload(jpg(8 * 1024 * 1024 + 1))
  assert.deepEqual([big.status, (await big.json()).error], [400, 'Images can be up to 8 MB'])
  assert.equal((await fetch(base + (await good.json()).url)).status, 200)
  process.env.RENDER = 'true'
  const refused = await upload(jpg(10))
  delete process.env.RENDER
  assert.equal(refused.status, 503, 'never saved to a disk that is wiped')
})

test('login locks after repeated failures', async () => {
  for (let i = 0; i < 8; i++) assert.equal((await call('/api/auth/login', 'POST', { email: 'a@b.co', password: 'no' })).status, 401)
  assert.equal((await call('/api/auth/login', 'POST', { email: 'a@b.co', password: 'correct-horse-1' })).status, 429)
})
