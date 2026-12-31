import { Router } from 'express'
import type { Model } from 'mongoose'
import { z } from 'zod'
import { requireAuth } from '../middleware/auth.ts'

type Row = Record<string, unknown>
const isDuplicate = (err: unknown) => (err as { code?: number }).code === 11000

/**
 * Public list of published rows, plus signed-in list (?all=1), create, replace and delete.
 * `fields` lists what the API returns, in order, as [API name, database name].
 */
export function crud(collection: Model<any>, schema: z.ZodType<object>, fields: [api: string, db: string][], defaults: Row = {}) {
  const router = Router()
  const dbName = Object.fromEntries(fields)
  const { sort, published } = dbName
  const toRow = (data: object) => Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined).map(([k, v]) => [dbName[k], v]))
  const fromRow = (row: Row) => Object.fromEntries(fields.map(([api, db]) => [api, row[db]]))
  const list = async (where: Row) => (await collection.find(where).sort({ [sort]: 1, _id: 1 }).lean<Row[]>()).map(fromRow)
  const highest = async (field: string) => (await collection.findOne().sort({ [field]: -1 }).lean<Row>())?.[field] as number | undefined
  const idOf = (param: unknown) => (/^\d{1,15}$/.test(String(param)) ? Number(param) : -1) // -1 matches nothing

  async function create(row: Row, tries = 5): Promise<Row> {
    try {
      const made = await collection.create({ ...row, _id: ((await highest('_id')) ?? 0) + 1, [sort]: ((await highest(sort)) ?? -1) + 1 })
      return made.toObject()
    } catch (err) {
      if (tries > 1 && isDuplicate(err)) return create(row, tries - 1) // another create took that id
      throw err
    }
  }

  router.get('/', (req, res, next) => {
    if (!req.query.all) return list({ [published]: true }).then((rows) => void res.json(rows))
    requireAuth(req, res, (err) => (err ? next(err) : list({}).then((rows) => res.json(rows), next)))
  })
  router.post('/', requireAuth, async (req, res) => {
    res.status(201).json(fromRow(await create(toRow({ ...defaults, ...schema.parse(req.body) }))))
  })
  // Body: every id in its new order.
  router.put('/order', requireAuth, async (req, res) => {
    const ids = z.array(z.number().int()).max(1000).parse(req.body)
    // Not a transaction, which a standalone local MongoDB lacks. If it is cut short, saving the order again fixes it.
    if (ids.length) await collection.bulkWrite(ids.map((_id, i) => ({ updateOne: { filter: { _id }, update: { $set: { [sort]: i } } } })))
    res.json(await list({}))
  })
  router.put('/:id', requireAuth, async (req, res) => {
    const data = toRow(schema.parse(req.body))
    const row = await collection.findByIdAndUpdate(idOf(req.params.id), { $set: data }, { returnDocument: 'after', runValidators: true }).lean<Row>()
    if (!row) return void res.status(404).json({ error: 'It no longer exists' })
    res.json(fromRow(row))
  })
  router.delete('/:id', requireAuth, async (req, res) => {
    await collection.deleteOne({ _id: idOf(req.params.id) })
    res.status(204).end()
  })
  return router
}
