import { cpSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { copyEdits, seedBanners, seedProducts, seedRangeSlide, seedSlides } from './seed.ts'

const dataDir = resolve(process.env.DATA_DIR ?? './data')
export const uploadsDir = join(dataDir, 'uploads')
mkdirSync(uploadsDir, { recursive: true })

export const db = new DatabaseSync(join(dataDir, 'orenza.db'))
db.exec('PRAGMA journal_mode = WAL')

export type Row = Record<string, string | number | null>

/** Table and column names come from our own schemas, never from a request. */
export function insert(table: string, row: Row) {
  const cols = Object.keys(row)
  const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')}) RETURNING *`
  return db.prepare(sql).get(...Object.values(row)) as Row
}

export function transaction(work: () => void) {
  db.exec('BEGIN IMMEDIATE')
  try {
    work()
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

/** Each step runs once, in order. Append new steps; never edit one that has shipped. */
const migrations = [
  () => {
    db.exec(`
      CREATE TABLE banners (
        id INTEGER PRIMARY KEY, placement TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
        image TEXT NOT NULL, imageAlt TEXT NOT NULL, ctaLabel TEXT NOT NULL, ctaHref TEXT NOT NULL,
        sort INTEGER NOT NULL, published INTEGER NOT NULL
      );
      CREATE TABLE products (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, summary TEXT NOT NULL,
        packSize TEXT NOT NULL, specs TEXT NOT NULL, prepNotes TEXT NOT NULL, image TEXT NOT NULL,
        imageAlt TEXT NOT NULL, featured INTEGER NOT NULL, sort INTEGER NOT NULL, published INTEGER NOT NULL
      );
      CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`)
    seedBanners.forEach((b, i) => insert('banners', { ...b, sort: i, published: 1 }))
    seedProducts.forEach((p, i) => insert('products', { ...p, featured: 1, sort: i, published: 1 }))
  },
  // Home becomes a slider: swap the original cut-out for its full-width version and add two slides.
  () => {
    db.exec("UPDATE banners SET image = '/uploads/hero-kunafa.jpg' WHERE placement = 'home' AND image = '/uploads/kunafa-pack.png'")
    seedSlides.forEach((b, i) => insert('banners', { ...b, sort: 100 + i, published: 1 }))
  },
  // Slides now show whole packs in a frame. Two slides: the lead and the range. The single-product ones stay, hidden.
  () => {
    db.exec(`
      UPDATE banners SET image = '/uploads/kunafa-pack.png' WHERE image = '/uploads/hero-kunafa.jpg';
      UPDATE banners SET image = '/uploads/konafah-pack.png', published = 0 WHERE image = '/uploads/hero-konafah.jpg';
      UPDATE banners SET image = '/uploads/samosa-pack.png', published = 0 WHERE image = '/uploads/hero-samosa.jpg';`)
    insert('banners', { ...seedRangeSlide, sort: 99, published: 1 })
  },
  () => {
    for (const [column, from, to] of copyEdits) db.prepare(`UPDATE banners SET ${column} = ? WHERE ${column} = ?`).run(to, from)
  },
  // Enquiry sections get a photo in place of the printed pattern.
  () => {
    const set = db.prepare("UPDATE banners SET image = ?, imageAlt = ? WHERE placement = ? AND image = ''")
    set.run('/uploads/range.png', seedRangeSlide.imageAlt, 'enquiry')
    set.run('/uploads/kunafa-dish.jpg', 'Golden baked kunafa topped with chopped pistachios', 'export')
  },
  // Slides can have a separate picture for phones.
  () => db.exec("ALTER TABLE banners ADD COLUMN mobileImage TEXT NOT NULL DEFAULT ''"),
]
const { user_version: version } = db.prepare('PRAGMA user_version').get() as { user_version: number }
if (version < migrations.length) {
  cpSync(join(import.meta.dirname, '../../seed'), uploadsDir, { recursive: true, force: false })
  transaction(() => {
    migrations.slice(version).forEach((step) => step())
    db.exec(`PRAGMA user_version = ${migrations.length}`)
  })
}
