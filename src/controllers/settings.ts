import type { RequestHandler } from 'express'
import { Settings } from '../db/models.ts'
import { settingFields, settingsSchema, siteText } from '../schema.ts'

const defaults = { ...siteText, ...Object.fromEntries(settingFields.map((f) => [f.key, f.value])) }
const current = async (): Promise<Record<string, string>> => {
  const { _id, ...saved } = (await Settings.findById('site').lean<Record<string, string>>()) ?? {}
  return { ...defaults, ...saved }
}

export const getSettings: RequestHandler = async (_req, res) => void res.json(await current())

export const getFields: RequestHandler = async (_req, res) => {
  const values = await current()
  res.json(settingFields.map((f) => ({ ...f, value: values[f.key] })))
}

export const putSettings: RequestHandler = async (req, res) => {
  const data = settingsSchema.parse(req.body)
  await Settings.updateOne({ _id: 'site' }, { $set: data }, { upsert: true, runValidators: true })
  res.json(await current())
}
