import 'server-only'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? '')

const dateTime = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'short',
  timeZone: 'Asia/Jakarta',
  timeZone: 'Asia/Jakarta',
})

/** Mengembalikan admin yang sedang login (cookie panel /admin), atau null. */
export async function requireAdmin() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return user?.collection === 'admins' ? user : null
}

export async function getSellerOptions() {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'sellers',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    sort: 'name',
  })
  return result.docs.map((seller) => ({ id: seller.id, name: seller.name }))
}

export async function getSalesReport({ sellerId, from, to }) {
  const payload = await getPayloadClient()
  const and = [{ status: { equals: 'valid' } }, { processingStatus: { equals: 'completed' } }]
  if (sellerId) and.push({ 'product.seller': { equals: sellerId } })
  if (isDate(from)) and.push({ createdAt: { greater_than_equal: `${from}T00:00:00+07:00` } })
  if (isDate(to)) and.push({ createdAt: { less_than_equal: `${to}T23:59:59.999+07:00` } })

  const result = await payload.find({
    collection: 'orders',
    depth: 0,
    overrideAccess: true,
    pagination: false,
    sort: 'createdAt',
    where: { and },
  })

  const rows = result.docs.map((order) => ({
    buyer: order.buyerName ?? '',
    code: order.orderCode ?? '',
    date: dateTime.format(new Date(order.createdAt)),
    product: order.productName ?? '',
    quantity: order.quantity ?? 0,
    seller: order.sellerName ?? '',
    total: order.total ?? 0,
    unitPrice: order.unitPrice ?? 0,
    whatsapp: order.buyerWhatsApp ?? '',
  }))

  const bySeller = new Map()
  for (const row of rows) {
    const entry = bySeller.get(row.seller) ?? { orders: 0, revenue: 0, seller: row.seller, units: 0 }
    entry.orders += 1
    entry.units += row.quantity
    entry.revenue += row.total
    bySeller.set(row.seller, entry)
  }

  let sellerName = ''
  if (sellerId) {
    try {
      const seller = await payload.findByID({
        collection: 'sellers',
        depth: 0,
        id: sellerId,
        overrideAccess: true,
      })
      sellerName = seller.name
    } catch {}
  }

  return {
    bySeller: [...bySeller.values()].sort((a, b) => b.revenue - a.revenue),
    from: isDate(from) ? from : '',
    rows,
    sellerName,
    to: isDate(to) ? to : '',
    totals: {
      orders: rows.length,
      revenue: rows.reduce((sum, row) => sum + row.total, 0),
      units: rows.reduce((sum, row) => sum + row.quantity, 0),
    },
  }
}

// Sel yang diawali = + - @ dianggap rumus oleh Excel; beri tanda petik agar aman.
const cell = (value) => {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}
const line = (...cells) => cells.map(cell).join(',')

export function toCsv(report) {
  const lines = [
    line('LAPORAN PENJUALAN DANUCUAN'),
    line('Penjual', report.sellerName || 'Semua penjual'),
    line('Periode', `${report.from || 'awal'} s/d ${report.to || 'sekarang'}`),
    line('Dicetak', dateTime.format(new Date())),
    '',
    line('Tanggal', 'Kode Pesanan', 'Penjual', 'Produk', 'Jumlah', 'Harga Satuan', 'Total', 'Pembeli', 'WhatsApp Pembeli'),
    ...report.rows.map((row) =>
      line(row.date, row.code, row.seller, row.product, row.quantity, row.unitPrice, row.total, row.buyer, row.whatsapp),
    ),
    line('TOTAL', `${report.totals.orders} pesanan`, '', '', report.totals.units, '', report.totals.revenue, '', ''),
  ]

  if (!report.sellerName && report.bySeller.length > 0) {
    lines.push('', line('RINGKASAN PER PENJUAL'), line('Penjual', 'Pesanan', 'Unit Terjual', 'Omzet'))
    for (const entry of report.bySeller) {
      lines.push(line(entry.seller, entry.orders, entry.units, entry.revenue))
    }
  }
  // BOM supaya Excel membaca UTF-8 dengan benar
  return `\uFEFF${lines.join('\r\n')}\r\n`
}