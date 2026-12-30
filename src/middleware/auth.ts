import { createHmac } from 'node:crypto'
import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'

export const cookieName = 'orenza_admin'
const secret = process.env.JWT_SECRET ?? ''
if (secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters. See backend/.env.example')
// The password is part of the signing key, so changing it signs everyone out.
const key = createHmac('sha256', secret).update(process.env.ADMIN_PASSWORD ?? '').digest()

export const signToken = () => jwt.sign({ role: 'admin' }, key, { algorithm: 'HS256', expiresIn: '12h' })

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.headers.cookie?.match(new RegExp(`(?:^|; )${cookieName}=([^;]+)`))?.[1]
  try {
    jwt.verify(token ?? '', key, { algorithms: ['HS256'] })
  } catch {
    return void res.status(401).json({ error: 'Please sign in' })
  }
  next()
}
