import { crud } from '../controllers/crud.ts'
import { Product } from '../db/models.ts'
import { productSchema } from '../schema.ts'

const same = ['name', 'category', 'summary', 'packSize', 'specs', 'prepNotes', 'image', 'imageAlt', 'featured', 'sort', 'published']
export default crud(Product, productSchema, [['id', '_id'], ...same.map((f): [string, string] => [f, f])])
