import { createHash, timingSafeEqual } from 'node:crypto'
import type { RequestHandler } from 'express'
import { z } from 'zod'
import { cookieName, signToken } from '../middleware/auth.ts'

// ponytail: one admin from the environment; add a users table when a second person needs their own login.
const { ADMIN_EMAIL = '', ADMIN_PASSWORD = '' } = process.env
if (!ADMIN_EMAIL || ADMIN_PASSWORD.length < 12) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters')

const sha = (s: string) => createHash('sha256').update(s).digest()
const same = (a: string, b: string) => timingSafeEqual(sha(a), sha(b))
const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' } as const

// ponytail: in-memory attempt counter, resets on restart; move to a shared store if the API runs on several machines.
const WINDOW = 15 * 60_000
const failures = new Map<string, { count: number; until: number }>()

export const login: RequestHandler = (req, res) => {
  const now = Date.now()
  for (const [k, f] of failures) if (f.until < now) failures.delete(k)
  const ip = req.ip ?? ''
  const seen = failures.get(ip) ?? { count: 0, until: now + WINDOW }
  if (seen.count >= 8) return void res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' })

  const { email, password } = z.object({ email: z.string().max(200), password: z.string().max(200) }).parse(req.body)
  const ok = [same(email.trim().toLowerCase(), ADMIN_EMAIL.toLowerCase()), same(password, ADMIN_PASSWORD)].every(Boolean)
  if (!ok) {
    failures.set(ip, { ...seen, count: seen.count + 1 })
    return void res.status(401).json({ error: 'That email and password do not match' })
  }
  failures.delete(ip)
  res.cookie(cookieName, signToken(), { ...cookie, maxAge: 12 * 3600_000 }).json({ ok: true })
}

export const logout: RequestHandler = (_req, res) => void res.clearCookie(cookieName, cookie).json({ ok: true })
