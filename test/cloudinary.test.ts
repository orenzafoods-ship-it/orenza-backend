import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { after, test } from 'node:test'

// Stands in for Cloudinary. The SDK takes its address from CLOUDINARY_URL; the three separate keys must win over the rest of it.
let reply: [status: number, body: object] | null = null
let sent = ''
const fake = createServer((req, res) => {
  const chunks: Buffer[] = []
  req.on('data', (c) => chunks.push(c)).on('end', () => {
    sent = req.url + Buffer.concat(chunks).toString('latin1')
    if (!reply) return void req.socket.destroy()
    res.writeHead(reply[0]).end(JSON.stringify(reply[1]))
  })
})
await new Promise<void>((ok) => fake.listen(0, '127.0.0.1', ok))
const port = (s: typeof fake) => (s.address() as AddressInfo).port

const env = { JWT_SECRET: 'x'.repeat(32), ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'correct-horse-1', MONGODB_URI: 'mongodb+srv://u:p@c.mongodb.net/orenza?w=majority' }
const keys = { CLOUDINARY_CLOUD_NAME: 'demo', CLOUDINARY_API_KEY: '123', CLOUDINARY_API_SECRET: 's' }
Object.assign(process.env, env, keys, { CLOUDINARY_URL: `cloudinary://old:old@old?upload_prefix=http://127.0.0.1:${port(fake)}` })
const { app } = await import('../src/app.ts')
const { readConfig, readMongoUri } = await import('../src/config.ts')
const { cookieName, signToken } = await import('../src/middleware/auth.ts')
const server = app.listen(0)
after(() => { server.close(); fake.close() })

const upload = async () => {
  const form = new FormData()
  form.set('image', new Blob([new Uint8Array([0xff, 0xd8, 0xff])]), 'x.jpg')
  const res = await fetch(`http://127.0.0.1:${port(server)}/api/uploads`, { method: 'POST', headers: { cookie: `${cookieName}=${signToken()}` }, body: form })
  return [res.status, await res.json()]
}

test('uploads go to Cloudinary, and failures are explained', async () => {
  const url = 'https://res.cloudinary.com/demo/image/upload/v1/orenza/a.jpg'
  reply = [200, { secure_url: url, public_id: 'orenza/a' }]
  assert.deepEqual(await upload(), [201, { url }])
  assert.match(sent, /^\/v1_1\/demo\//)
  assert.match(sent, /name="api_key"\r\n\r\n123\r\n/)
  for (const [answer, status, message] of [
    [[401, { error: { message: 'Invalid Signature' } }], 502, /refused the sign-in/],
    [[400, { error: { message: 'Invalid image file' } }], 400, /Invalid image file/],
    [[420, { error: { message: 'Rate Limit Exceeded' } }], 502, /limit/],
    [[503, {}], 502, /could not be sent/],
    [null, 502, /could not be sent/],
  ] as const) {
    reply = answer as typeof reply
    const [got, body] = await upload()
    assert.equal(got, status)
    assert.match(body.error, message)
  }
})

test('settings are checked at startup', () => {
  assert.equal(readConfig(env).cloudinary, null)
  assert.equal(readConfig({ ...env, CLOUDINARY_CLOUD_NAME: '', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '', CLOUDINARY_URL: '' }).cloudinary, null)
  assert.deepEqual(readConfig({ ...env, ...keys }).cloudinary, { cloud_name: 'demo', api_key: '123', api_secret: 's' })
  assert.deepEqual(readConfig({ ...env, CLOUDINARY_URL: 'cloudinary://k:s@demo' }).cloudinary, {})
  assert.equal(readMongoUri({ MONGODB_URI: 'mongodb://a:1,b:2/orenza' }), 'mongodb://a:1,b:2/orenza')
  for (const [bad, message] of [
    [{ MONGODB_URI: undefined }, /MONGODB_URI is missing/],
    [{ MONGODB_URI: 'mongodb+srv://<user>:p@c.net/orenza' }, /placeholders/],
    [{ MONGODB_URI: 'mongodb+srv://u:p@c.net/?w=majority' }, /name the database/],
    [{ ADMIN_PASSWORD: 'short' }, /ADMIN_PASSWORD must be at least 12/],
    [{ JWT_SECRET: 'short' }, /JWT_SECRET/],
    [{ PORT: 'abc' }, /PORT/],
    [{ CLOUDINARY_CLOUD_NAME: 'demo' }, /CLOUDINARY_API_KEY is missing[^]*CLOUDINARY_API_SECRET is missing/],
    [{ CLOUDINARY_URL: 'https://x' }, /CLOUDINARY_URL must look like/],
  ] as const) assert.throws(() => readConfig({ ...env, ...bad }), message)
})
