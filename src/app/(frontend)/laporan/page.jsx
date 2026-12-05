import { redirect } from 'next/navigation'
import { Button, Field, SectionHeading, SelectField } from '@/components/ui'
import { getSalesReport, getSellerOptions, requireAdmin } from '@/lib/admin-report'
import { formatRupiah } from '@/lib/marketplace-shared'

export const metadata = { robots: { follow: false, index: false }, title: 'Laporan Penjualan (Admin)' }

const text = (value) => (typeof value === 'string' ? value : '')

export default async function AdminSalesReportPage({ searchParams }) {
  const admin = await requireAdmin()
  if (!admin) redirect('/admin/login')

  const params = await searchParams
  const filters = { from: text(params.from), sellerId: text(params.seller), to: text(params.to) }
  const [sellers, report] = await Promise.all([getSellerOptions(), getSalesReport(filters)])

  const query = new URLSearchParams()
  if (filters.sellerId) query.set('seller', filters.sellerId)
  if (filters.from) query.set('from', filters.from)
  if (filters.to) query.set('to', filters.to)

  return (
    <div className="px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Hanya menghitung pesanan yang sudah valid dan selesai diproses. Unduh CSV lalu berikan ke penjual."
          // eyebrow="Admin"
          title="Laporan Penjualan"
        />

        <form action="/laporan" className="mt-10 grid gap-4 md:grid-cols-4 md:items-end" method="get">
          <SelectField defaultValue={filters.sellerId} label="Penjual" name="seller">
            <option value="">Semua penjual</option>
            {sellers.map((seller) => (
              <option key={seller.id} value={seller.id}>
                {seller.name}
              </option>
            ))}
          </SelectField>
          <Field defaultValue={report.from} label="Dari tanggal" name="from" type="date" />
          <Field defaultValue={report.to} label="Sampai tanggal" name="to" type="date" />
          <Button type="submit">Tampilkan</Button>
        </form>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Pesanan selesai', report.totals.orders],
            ['Unit terjual', report.totals.units],
            ['Omzet', formatRupiah(report.totals.revenue)],
          ].map(([label, value]) => (
            <div className="rounded-[2rem] border-2 border-danu-light-green bg-white p-6" key={label}>
              <p className="text-xs font-semibold uppercase text-danu-muted">{label}</p>
              <p className="mt-2 text-2xl font-bold text-danu-ink">{value}</p>
            </div>
          ))}
        </div>

        <a
          className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-danu-orange px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-danu-orange-dark"
          download
          href={`/laporan/penjualan?${query.toString()}`}
        >
          Unduh CSV{report.sellerName ? ` — ${report.sellerName}` : ''}
        </a>

        {!report.sellerName && report.bySeller.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-[2rem] border-2 border-danu-light-green bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-danu-cream text-xs uppercase text-danu-muted">
                <tr>
                  <th className="px-5 py-3">Penjual</th>
                  <th className="px-5 py-3">Pesanan</th>
                  <th className="px-5 py-3">Unit</th>
                  <th className="px-5 py-3">Omzet</th>
                </tr>
              </thead>
              <tbody>
                {report.bySeller.map((entry) => (
                  <tr className="border-t" key={entry.seller}>
                    <td className="px-5 py-3 font-semibold">{entry.seller}</td>
                    <td className="px-5 py-3">{entry.orders}</td>
                    <td className="px-5 py-3">{entry.units}</td>
                    <td className="px-5 py-3">{formatRupiah(entry.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}