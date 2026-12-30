import type { RequestHandler } from 'express'
import { db, transaction } from '../db/index.ts'
import { settingFields, settingsSchema, siteText } from '../schema.ts'

const defaults = { ...siteText, ...Object.fromEntries(settingFields.map((f) => [f.key, f.value])) }
const current = (): Record<string, string> => ({
  ...defaults,
  ...Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map((r) => [r.key, r.value])),
})

export const getSettings: RequestHandler = (_req, res) => void res.json(current())

export const getFields: RequestHandler = (_req, res) => {
  const values = current()
  res.json(settingFields.map((f) => ({ ...f, value: values[f.key] })))
}

export const putSettings: RequestHandler = (req, res) => {
  const data = settingsSchema.parse(req.body)
  const save = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value')
  transaction(() => {
    for (const [key, value] of Object.entries(data)) save.run(key, value as string)
  })
  res.json(current())
}
