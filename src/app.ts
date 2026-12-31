import express, { type ErrorRequestHandler } from 'express'
import multer from 'multer'
import { ZodError } from 'zod'
import { requireAuth } from './middleware/auth.ts'
import { cors } from './middleware/cors.ts'
import { seedDir, storeImage, upload, uploadsDir } from './middleware/upload.ts'
import auth from './routes/auth.ts'
import banners from './routes/banners.ts'
import products from './routes/products.ts'
import settings from './routes/site-settings.ts'

export const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 'loopback') // the Next apps proxy to us, so req.ip is the real client
app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  next()
})
app.use('/api', cors)
// For Render's health check. It touches nothing else, so it answers as soon as the server is up.
app.get('/api/health', (_req, res) => void res.set('Cache-Control', 'no-store').json({ ok: true }))
app.use(express.json({ limit: '200kb' }))

for (const dir of [uploadsDir, seedDir]) app.use('/uploads', express.static(dir, { immutable: true, maxAge: '1y', index: false }))
app.use('/api/auth', auth)
app.use('/api/banners', banners)
app.use('/api/products', products)
app.use('/api/settings', settings)
app.post('/api/uploads', requireAuth, upload, storeImage)
app.use((_req, res) => void res.status(404).json({ error: 'Not found' }))

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const fields = Object.fromEntries(err.issues.map((i) => [i.path.join('.') || i.code, i.message]))
    return void res.status(400).json({ error: 'Some fields need attention', fields })
  }
  if (err instanceof multer.MulterError) return void res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Images can be up to 8 MB' : err.message })
  if (err.status >= 400 && err.status < 500) return void res.status(err.status).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server' })
}
app.use(onError)
