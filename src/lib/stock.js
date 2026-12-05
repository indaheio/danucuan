// Catatan: JANGAN tambahkan `import 'server-only'` di sini, file ini dipakai juga oleh hook collection.
import { and, eq, gte, sql } from '@payloadcms/db-postgres/drizzle'

const productsTable = (payload) => payload.db.tables.products

export async function reserveStock(payload, productId, quantity) {
  const table = productsTable(payload)
  const rows = await payload.db.drizzle
    .update(table)
    .set({ stock: sql`${table.stock} - ${quantity}` })
    .where(and(eq(table.id, productId), gte(table.stock, quantity)))
    .returning({ stock: table.stock })
  if (rows.length === 0) throw new Error('Stok produk tidak mencukupi.')
  return Number(rows[0].stock)
}

export async function releaseStock(payload, productId, quantity) {
  const table = productsTable(payload)
  const rows = await payload.db.drizzle
    .update(table)
    .set({ stock: sql`${table.stock} + ${quantity}` })
    .where(eq(table.id, productId))
    .returning({ stock: table.stock })
  return rows[0] ? Number(rows[0].stock) : null
}

export async function recordSale(payload, productId, quantity) {
  const table = productsTable(payload)
  await payload.db.drizzle
    .update(table)
    .set({ soldCount: sql`coalesce(${table.soldCount}, 0) + ${quantity}` })
    .where(eq(table.id, productId))
}

export async function bumpClickCount(payload, productId) {
  const table = productsTable(payload)
  await payload.db.drizzle
    .update(table)
    .set({ clickCount: sql`coalesce(${table.clickCount}, 0) + 1` })
    .where(eq(table.id, productId))
}