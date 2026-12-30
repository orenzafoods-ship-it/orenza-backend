import { crud } from '../controllers/crud.ts'
import { bannerDefaults, bannerSchema } from '../schema.ts'

export default crud('banners', bannerSchema, bannerDefaults)
