import { getSalesReport, requireAdmin, toCsv } from '@/lib/admin-report'

export async function GET(request) {
  const admin = await requireAdmin()
  if (!admin) return new Response('Hanya untuk admin.', { status: 401 })

  const params = new URL(request.url).searchParams
  const report = await getSalesReport({
    from: params.get('from') ?? '',
    sellerId: params.get('seller') ?? '',
    to: params.get('to') ?? '',
  })

  const slug =
    (report.sellerName || 'semua-penjual')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'penjual'
  const filename = `laporan-penjualan-${slug}-${report.from || 'awal'}-${report.to || 'sekarang'}.csv`

  return new Response(toCsv(report), {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Type': 'text/csv; charset=utf-8',
    },
  })
}