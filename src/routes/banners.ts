import { crud } from '../controllers/crud.ts'
import { Banner } from '../db/models.ts'
import { bannerDefaults, bannerSchema } from '../schema.ts'

export default crud(Banner, bannerSchema, [
  ['id', '_id'], ['placement', 'placement'], ['title', 'title'], ['body', 'body'], ['image', 'desktopImage'], ['imageAlt', 'imageAlt'],
  ['ctaLabel', 'ctaLabel'], ['ctaHref', 'ctaHref'], ['sort', 'order'], ['published', 'visible'], ['mobileImage', 'mobileImage'],
  ['desktopImage', 'desktopImage'],
], bannerDefaults)
