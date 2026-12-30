import { crud } from '../controllers/crud.ts'
import { productSchema } from '../schema.ts'

export default crud('products', productSchema)
