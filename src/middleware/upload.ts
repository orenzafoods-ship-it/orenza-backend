import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { v2 as cloudinary } from 'cloudinary'
import type { RequestHandler } from 'express'
import multer from 'multer'
import { uploadsDir } from '../db/index.ts'

export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } }).single('image')

/** Decide the type from the bytes; the browser's filename and mime type are not trusted. */
function imageType(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png'
  if (b.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg'
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  return null
}

export const storeImage: RequestHandler = async (req, res) => {
  const type = req.file && imageType(req.file.buffer)
  if (!req.file || !type) return void res.status(400).json({ error: 'Choose a PNG, JPG or WebP image' })
  const { buffer } = req.file

  if (process.env.CLOUDINARY_URL) {
    const url = await new Promise<string>((ok, fail) =>
      cloudinary.uploader
        .upload_stream({ folder: 'orenza', resource_type: 'image' }, (err, r) => (r ? ok(r.secure_url) : fail(new Error(err?.message))))
        .end(buffer),
    )
    return void res.status(201).json({ url })
  }
  const name = `${randomUUID()}.${type}`
  await writeFile(join(uploadsDir, name), buffer)
  res.status(201).json({ url: `/uploads/${name}` })
}
