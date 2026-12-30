import { crud } from '../controllers/crud.ts'
import { bannerSchema } from '../schema.ts'

export default crud('banners', bannerSchema)
