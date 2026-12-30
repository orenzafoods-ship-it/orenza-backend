/** Asks for the admin login and writes it to backend/.env. Run again to change it; other settings are kept. */
import { randomBytes } from 'node:crypto'
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { parseEnv } from 'node:util'

const file = join(import.meta.dirname, '.env')
let text = readFileSync(existsSync(file) ? file : `${file}.example`, 'utf8')
const current = parseEnv(text)

let hidden = false
const output = new Writable({ write(chunk, _enc, done) { if (!hidden) process.stdout.write(chunk); done() } })
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY })
const lines = rl[Symbol.asyncIterator]()
async function ask(question: string, secret = false) {
  process.stdout.write(question)
  hidden = secret
  const { value, done } = await lines.next()
  hidden = false
  if (secret) process.stdout.write('\n')
  if (done) stop('Cancelled. Nothing was changed.')
  return String(value)
}
function stop(message: string): never {
  console.error(message)
  process.exit(1)
}

const email = (await ask(`Admin email${current.ADMIN_EMAIL ? ` [${current.ADMIN_EMAIL}]` : ''}: `)).trim() || current.ADMIN_EMAIL
if (!email || !/^[^\s@']+@[^\s@']+$/.test(email)) stop('That is not an email address. Nothing was changed.')
const password = await ask('New password, at least 12 characters (hidden): ', true)
if (password.length < 12 || password.length > 200 || /['\r\n]/.test(password)) stop("Use 12 to 200 characters, without a ' mark. Nothing was changed.")
if ((await ask('Same password again: ', true)) !== password) stop('The passwords do not match. Nothing was changed.')
rl.close()

const set = (key: string, value: string) => {
  const line = `${key}='${value}'`
  const found = new RegExp(`^${key}=.*$`, 'm')
  text = found.test(text) ? text.replace(found, () => line) : `${text.trimEnd()}\n${line}\n`
}
set('ADMIN_EMAIL', email)
set('ADMIN_PASSWORD', password)
if ((current.JWT_SECRET ?? '').length < 32) set('JWT_SECRET', randomBytes(32).toString('hex'))
writeFileSync(file, text, { mode: 0o600 })
chmodSync(file, 0o600)
console.log('Saved to backend/.env. Restart the backend, then sign in at http://localhost:3001')
