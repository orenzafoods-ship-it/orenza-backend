import { z } from 'zod'

const line = (max = 200) => z.string().trim().max(max)
const text = z.string().trim().max(4000)
const image = line(500).regex(/^(|\/uploads\/[\w.-]+|https:\/\/res\.cloudinary\.com\/\S+)$/, 'Upload an image')

export const placements = ['home', 'story', 'enquiry', 'about', 'export', 'products', 'contact'] as const

/** Only placement and published are required. Text that is not sent is left as it was, or empty on a new banner. */
export const bannerSchema = z.object({
  placement: z.enum(placements),
  title: line().optional(), // when empty, the slider uses heroTitle and heroBody
  body: text.optional(),
  desktopImage: image.optional(),
  image: image.optional(), // older name for desktopImage
  mobileImage: image.optional(),
  imageAlt: line().optional(),
  ctaLabel: line(60).optional(),
  ctaHref: line(500).regex(/^(|whatsapp|\/(?!\/)\S*|https:\/\/\S+)$/, 'Use "whatsapp", a page such as /products, or an https:// link').optional(),
  published: z.boolean(),
}).transform(({ desktopImage, ...b }) => (desktopImage === undefined ? b : { ...b, image: desktopImage }))
  .refine((b) => b.placement !== 'home' || b.image || b.mobileImage, { path: ['desktopImage'], message: 'Add a desktop or mobile image' })
export const bannerDefaults = { title: '', body: '', image: '', mobileImage: '', imageAlt: '', ctaLabel: '', ctaHref: '' }

export const productSchema = z.object({
  name: line().min(1, 'Add a name'),
  category: line(60).min(1, 'Add a category'),
  summary: text,
  packSize: line(60),
  specs: text, // one "Label: value" per line
  prepNotes: text, // one step per line
  image,
  imageAlt: line(),
  featured: z.boolean(),
  published: z.boolean(),
})

type Field = { key: string; group: string; label: string; type: 'line' | 'text' | 'image' | 'number' | 'check'; value: string; hint?: string }
const group = (name: string, fields: [string, string, Field['type'], string, string?][]): Field[] =>
  fields.map(([key, label, type, value, hint]) => ({ key, group: name, label, type, value, hint }))

/** Fixed wording the storefront needs. Not in the admin: change it here. */
export const siteText = {
  whatsappMessage: 'Hello Orenza, I would like to make an enquiry.\nProduct:\nQuantity:\nDestination:',
  whatsappProductMessage: 'Hello Orenza, I would like to enquire about {product}.\nQuantity:\nDestination:',
  brandName: 'Orenza',
  companyLine: 'A brand of Wellness Foods',
  footerText: 'Frozen samosa leaves, frozen konafah dough and roasted kunafa dough.',
  seoTitle: 'Orenza | Samosa leaves, konafah and kunafa dough',
  seoDescription: 'Orenza by Wellness Foods: frozen samosa leaves, frozen konafah dough and roasted kunafa dough. Enquire on WhatsApp.',
  heroTitle: 'The dough is done. Start with the filling.',
  heroBody: 'Frozen samosa leaves, frozen konafah dough and roasted kunafa dough. Packed by Wellness Foods for kitchens, distributors and importers.',
  navHome: 'Home',
  navProducts: 'Products',
  navAbout: 'About',
  navContact: 'Contact',
  enquireLabel: 'Enquire on WhatsApp',
  viewProductLabel: 'Specs and prep notes',
  rangeTitle: 'The range',
  rangeBody: 'Sold by enquiry to kitchens, distributors and importers.',
  storyTitle: 'Who we are',
  storyBody: 'Orenza is the frozen and specialty food brand of Wellness Foods.\nWe make samosa leaves, konafah dough and roasted kunafa dough, in small packs for retail freezers and large packs for working kitchens.\nWe sell by enquiry to kitchens, distributors and importers.',
  qualityTitle: 'How we work',
  quality1Title: 'Product',
  quality1Body: 'Samosa sheets that peel apart one at a time. Konafah strands that stay fine and loose.',
  quality2Title: 'Packing',
  quality2Body: '500\u00a0g for retail freezers, 5\u00a0kg for working kitchens. Product name and net weight on the front.',
  quality3Title: 'Enquiries',
  quality3Body: 'Our team answers on WhatsApp. If you have packing or labelling requirements, tell us in the first message.',
  filterAll: 'All products',
  prepTitle: 'Prep notes',
  packSizeLabel: 'Net weight',
  productsEmpty: 'Nothing in this category yet.',
  contactWhatsappLabel: 'WhatsApp',
  contactPhoneLabel: 'Phone',
  contactEmailLabel: 'Email',
  contactAddressLabel: 'Address',
  contactPending: 'Our contact details will be here shortly.',
}

/** Settings the admin can edit. Its forms are generated from this list. */
export const settingFields: Field[] = [
  ...group('Contact & WhatsApp', [
    ['whatsapp', 'WhatsApp number', 'line', '', 'Leave empty to use the number the site was set up with. Otherwise include the country code, for example +91 98765 43210'],
    ['phone', 'Phone', 'line', '+91 90722 98727'],
    ['email', 'Email', 'line', 'info@orenzafoods.com'],
    ['address', 'Address', 'text', 'Mannathuparamba, Edayur, Valanchery, Malappuram - 676552'],
    ['logo', 'Logo (optional)', 'image', '/uploads/logo.png', 'Transparent PNG, for dark backgrounds'],
  ]),
  ...group('Slider', [
    ['sliderAuto', 'Change slides automatically', 'check', 'true'],
    ['sliderSeconds', 'Seconds per slide', 'number', '1', 'From 1 to 20'],
  ]),
]

const special: Record<string, z.ZodType<string>> = {
  whatsapp: line(30).refine((v) => v === '' || /^[1-9]\d{7,14}$/.test(v.replace(/[\s()+-]/g, '')), 'Use the full number with country code'),
  phone: line(30).regex(/^(|\+?[\d\s()-]{6,})$/, 'Use digits, spaces and +'),
  sliderAuto: z.enum(['true', 'false']),
  sliderSeconds: z.string().regex(/^([1-9]|1\d|20)$/, 'Use a whole number from 1 to 20'),
  email: z.union([z.literal(''), z.email('Check the email address')]),
}
export const settingsSchema = z.strictObject(
  Object.fromEntries(settingFields.map((f) => [f.key, special[f.key] ?? (f.type === 'image' ? image : f.type === 'line' ? line() : text)])),
).partial()
