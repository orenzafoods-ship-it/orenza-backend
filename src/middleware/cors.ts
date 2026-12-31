import type { RequestHandler } from 'express'
import { readConfig } from '../config.ts'

const { corsOrigins } = readConfig()

/** Lets the listed sites call the API from the browser. Others get no CORS headers, so the browser blocks them. */
export const cors: RequestHandler = (req, res, next) => {
  const { origin } = req.headers
  res.vary('Origin')
  if (!origin) return next() // server to server, curl, health checks
  const allowed = corsOrigins.includes(origin)
  if (allowed) res.set({ 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' })
  else console.warn(`CORS: ${req.method} ${req.path} came from ${JSON.stringify(origin)}, which is not in CORS_ORIGIN (${corsOrigins.join(', ')})`)

  if (req.method !== 'OPTIONS') return next()
  if (allowed) res.set({
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': req.get('Access-Control-Request-Headers') ?? 'Content-Type',
    'Access-Control-Max-Age': '600',
  })
  res.status(204).end()
}
