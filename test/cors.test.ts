import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, mock, test } from 'node:test'

const env = { JWT_SECRET: 'x'.repeat(32), ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'correct-horse-1', MONGODB_URI: 'mongodb://unused/orenza' }
const site = 'https://orenza-frontend-smoky.vercel.app'
const admin = 'https://orenza-admin-alpha.vercel.app'
const local = ['http://localhost:3000', 'http://localhost:3001']
for (const key of Object.keys(process.env)) if (/^(CLOUDINARY_|RENDER$|NODE_ENV$)/.test(key)) delete process.env[key]
Object.assign(process.env, env, { CORS_ORIGIN: ` ${site}/ , ${admin}// ,` })
const { app } = await import('../src/app.ts')
const { readConfig } = await import('../src/config.ts')
const server = app.listen(0)
after(() => server.close())
const call = (path: string, method: string, origin?: string) => fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api/${path}`, {
  method, headers: { ...(origin && { origin }), ...(method === 'OPTIONS' && { 'access-control-request-method': 'PUT', 'access-control-request-headers': 'content-type,x-test' }) },
})

test('listed sites can call every route, with preflight and cookies', async () => {
  for (const origin of [site, admin, ...local])
    for (const path of ['health', 'auth/login', 'banners/1', 'products/order', 'settings', 'uploads']) {
      const res = await call(path, 'OPTIONS', origin)
      assert.equal(res.status, 204, path)
      assert.equal(res.headers.get('access-control-allow-origin'), origin)
      assert.equal(res.headers.get('access-control-allow-credentials'), 'true')
      assert.equal(res.headers.get('access-control-allow-headers'), 'content-type,x-test')
      assert.match(res.headers.get('access-control-allow-methods') ?? '', /PUT/)
    }
  const denied = await call('uploads', 'POST', admin)
  assert.deepEqual([denied.status, denied.headers.get('access-control-allow-origin')], [401, admin], 'errors are readable too')
})

test('other sites get a warning and no CORS headers', async () => {
  const warn = mock.method(console, 'warn', () => {})
  for (const origin of ['https://evil.test', `${site}.evil.test`, 'null'])
    for (const [method, status] of [['OPTIONS', 204], ['GET', 200]] as const) {
      const res = await call('health', method, origin)
      assert.deepEqual([res.status, res.headers.get('access-control-allow-origin')], [status, null], origin)
      assert.match(res.headers.get('vary') ?? '', /Origin/)
      assert.ok(warn.mock.calls.at(-1)?.arguments[0].includes(`"${origin}", which is not in CORS_ORIGIN`))
    }
  assert.equal(warn.mock.callCount(), 6)
  await call('health', 'GET')
  assert.equal(warn.mock.callCount(), 6, 'no Origin, no warning')
  warn.mock.restore()
})

test('CORS_ORIGIN is cleaned up and checked', () => {
  assert.deepEqual(readConfig({ ...env, NODE_ENV: 'production', CORS_ORIGIN: `${site}/, ${admin}` }).corsOrigins, [site, admin])
  assert.deepEqual(readConfig({ ...env, NODE_ENV: 'production' }).corsOrigins, [site, admin], 'default')
  assert.deepEqual(readConfig({ ...env, CORS_ORIGIN: '' }).corsOrigins, [site, admin, ...local])
  for (const bad of ['*', 'orenza.com', `${site}/path`]) assert.throws(() => readConfig({ ...env, CORS_ORIGIN: bad }), /CORS_ORIGIN/)
})
