import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { v2 as cloudinary, type UploadApiErrorResponse } from 'cloudinary'
import type { RequestHandler } from 'express'
import multer from 'multer'
import { readConfig } from '../config.ts'

/** Images that come with the code; the starting content uses them. */
export const seedDir = join(import.meta.dirname, '../../seed')
/** New images when Cloudinary is not set up, and any uploaded before it was. */
export const uploadsDir = join(import.meta.dirname, '../../data/uploads')

export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } }).single('image')

/** Decide the type from the bytes; the browser's filename and mime type are not trusted. */
function imageType(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png'
  if (b.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg'
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  return null
}

const { cloudinary: cloudinaryConfig } = readConfig()
if (cloudinaryConfig) cloudinary.config(cloudinaryConfig)

const toCloudinary = (buffer: Buffer) => new Promise<string>((ok, fail) => {
  const options = { folder: 'orenza', resource_type: 'image' } as const
  cloudinary.uploader.upload_stream(options, (err, r) => (r ? ok(r.secure_url) : fail(err ?? new Error('No answer')))).end(buffer)
})

export const storeImage: RequestHandler = async (req, res) => {
  const type = req.file && imageType(req.file.buffer)
  if (!req.file || !type) return void res.status(400).json({ error: 'Choose a PNG, JPG or WebP image' })
  const { buffer } = req.file

  if (cloudinaryConfig) {
    try {
      return void res.status(201).json({ url: await toCloudinary(buffer) })
    } catch (err) {
      const { http_code: code, message } = err as UploadApiErrorResponse
      console.error('Cloudinary upload failed:', code ?? '', message)
      if (code === 400) return void res.status(400).json({ error: `Cloudinary refused this image: ${message}` })
      const error = code === 401 || code === 403 ? 'Cloudinary refused the sign-in. Check the CLOUDINARY_ settings on the server'
        : code === 420 || code === 429 ? 'The Cloudinary account has reached its limit. Try again later'
        : 'The image could not be sent to Cloudinary. Try again in a minute'
      return void res.status(502).json({ error })
    }
  }
  if (process.env.RENDER) return void res.status(503).json({ error: 'Image uploads are not set up. Add the CLOUDINARY_ settings on the server' })
  const name = `${randomUUID()}.${type}`
  await mkdir(uploadsDir, { recursive: true })
  await writeFile(join(uploadsDir, name), buffer)
  res.status(201).json({ url: `/uploads/${name}` })
}
