import { createHmac } from 'node:crypto'
import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { readConfig } from '../config.ts'

export const cookieName = 'orenza_admin'
const { jwtSecret, adminPassword } = readConfig()
// The password is part of the signing key, so changing it signs everyone out.
const key = createHmac('sha256', jwtSecret).update(adminPassword).digest()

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
