import { model, Schema } from 'mongoose'

// Requests are validated by the zod schemas in ../schema.ts. Ids stay whole numbers: the admin's
// reorder call sends numbers, and product addresses on the site end in them.
const text = { type: String, default: '' }
const id = { type: Number, required: true }
const position = { type: Number, required: true }
const flag = { type: Boolean, required: true }
const options = { versionKey: false } as const

export const Banner = model('Banner', new Schema({
  _id: id, placement: { type: String, required: true },
  desktopImage: text, mobileImage: text, visible: flag, order: position,
  title: text, body: text, imageAlt: text, ctaLabel: text, ctaHref: text, // optional copy
}, options))

export const Product = model('Product', new Schema({
  _id: id, name: { type: String, required: true }, category: { type: String, required: true },
  summary: text, packSize: text, specs: text, prepNotes: text, image: text, imageAlt: text,
  featured: flag, sort: position, published: flag,
}, options))

/** One document. Values are strings because that is what the API sends; a missing one uses its default in ../schema.ts. */
export const Settings = model('Settings', new Schema({
  _id: { type: String, enum: ['site'], required: true },
  whatsapp: String, phone: String, email: String, address: String, logo: String,
  sliderAuto: { type: String, enum: ['true', 'false'] },
  sliderSeconds: { type: String, match: /^([1-9]|1\d|20)$/ },
}, { ...options, collection: 'settings' }))
