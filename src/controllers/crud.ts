import { Router } from 'express'
import { z } from 'zod'
import { db, insert, transaction, type Row } from '../db/index.ts'
import { requireAuth } from '../middleware/auth.ts'

const booleans = new Set(['published', 'featured'])
const fromRow = (row: Row) => ({
  ...Object.fromEntries(Object.entries(row).map(([k, v]) => [k, booleans.has(k) ? v === 1 : v])),
  ...('mobileImage' in row && { desktopImage: row.image }),
})
const toRow = (data: object) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'boolean' ? Number(v) : v])) as Row

/** Public list of published rows, plus signed-in list (?all=1), create, replace and delete. */
export function crud(table: 'banners' | 'products', schema: z.ZodType<object>, defaults: Row = {}) {
  const router = Router()
  const list = (where: string) => db.prepare(`SELECT * FROM ${table} ${where} ORDER BY sort, id`).all().map((r) => fromRow(r as Row))
  const nextSort = () => db.prepare(`SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM ${table}`).get()!.n as number

  router.get('/', (req, res, next) => {
    if (!req.query.all) return void res.json(list('WHERE published = 1'))
    requireAuth(req, res, (err) => (err ? next(err) : res.json(list(''))))
  })
  router.post('/', requireAuth, (req, res) => {
    res.status(201).json(fromRow(insert(table, { ...defaults, ...toRow(schema.parse(req.body)), sort: nextSort() })))
  })
  // Body: every id in its new order.
  router.put('/order', requireAuth, (req, res) => {
    const ids = z.array(z.number().int()).max(1000).parse(req.body)
    const save = db.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`)
    transaction(() => ids.forEach((id, i) => save.run(i, id)))
    res.json(list(''))
  })
  router.put('/:id', requireAuth, (req, res) => {
    const data = toRow(schema.parse(req.body))
    const set = Object.keys(data).map((k) => `${k} = ?`).join(', ')
    const row = db.prepare(`UPDATE ${table} SET ${set} WHERE id = ? RETURNING *`).get(...Object.values(data), String(req.params.id))
    if (!row) return void res.status(404).json({ error: 'It no longer exists' })
    res.json(fromRow(row as Row))
  })
  router.delete('/:id', requireAuth, (req, res) => {
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(String(req.params.id))
    res.status(204).end()
  })
  return router
}
