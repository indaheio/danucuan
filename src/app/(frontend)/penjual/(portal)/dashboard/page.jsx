import Image from 'next/image'
import { redirect } from 'next/navigation'
import { BagIcon } from '@/components/Icons'
import { Button, SectionHeading, StatusMessage } from '@/components/ui'
import { formatRating, formatRupiah, getPreorderState } from '@/lib/marketplace-shared'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerOrders, getSellerProducts } from '@/lib/seller-marketplace'

export default async function SellerDashboardPage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  const [products, orders] = await Promise.all([getSellerProducts(user), getSellerOrders(user)])
  const completedSold = orders
    .filter((order) => order.processingStatus === 'completed' && order.status === 'valid')
    .reduce((sum, order) => sum + order.quantity, 0)
  const summaries = [
    { label: 'Total Produk', value: products.length },
    { label: 'Total Pesanan', value: orders.length },
    { label: 'Pesanan Masuk', value: orders.filter((order) => order.status === 'pending').length },
    { label: 'Produk Terjual', value: completedSold },
  ]
  const totalClicks = products.reduce((sum, product) => sum + product.clickCount, 0)
  const topSelling = [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5)
  const topClicked = [...products].sort((a, b) => b.clickCount - a.clickCount).slice(0, 5)
  const maxSold = Math.max(1, ...topSelling.map((product) => product.soldCount))
  const maxClicks = Math.max(1, ...topClicked.map((product) => product.clickCount))
  const conversion = (product) =>
    product.clickCount ? Math.round((product.soldCount / product.clickCount) * 100) : 0

  return (
    <div className="px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-danu">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            align="left"
            description="Pantau etalase dan tindak lanjuti pesanan yang membutuhkan perhatian."
            eyebrow="Dashboard Penjual"
            title={`Halo, ${user.storeName}!`}
          />
          <Button href="/penjual/produk/tambah">Tambah Produk</Button>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {summaries.map((summary, index) => (
            <article
              className={`rounded-[2rem] border-2 p-6 shadow-danu ${
                index % 2 ? 'border-danu-green bg-danu-light-green' : 'border-danu-orange bg-white'
              }`}
              key={summary.label}
            >
              <BagIcon className="size-7 text-danu-orange" />
              <p className="mt-5 text-sm text-danu-muted">{summary.label}</p>
              <p className="mt-1 font-black text-4xl">{summary.value}</p>
            </article>
          ))}
        </div>

        <section
          aria-labelledby="laporan-heading"
          className="mt-12 rounded-[2rem] border-2 border-danu-green bg-white p-6 shadow-danu md:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-semibold text-xs uppercase tracking-danu text-danu-orange">
                Laporan
              </p>
              <h2 className="mt-1 font-bold text-2xl" id="laporan-heading">
                Produk terlaris &amp; paling sering dilihat
              </h2>
            </div>
            <p className="rounded-full bg-danu-light-green px-4 py-2 text-sm">
              Total klik detail: <strong>{totalClicks}</strong>
            </p>
          </div>
          {products.length === 0 ? (
            <div className="mt-6">
              <StatusMessage>Laporan muncul setelah kamu menambahkan produk.</StatusMessage>
            </div>
          ) : (
            <div className="mt-8 grid gap-8 lg:grid-cols-2">
              {[
                { key: 'sold', items: topSelling, label: 'Terlaris (terjual)', max: maxSold },
                { key: 'clicks', items: topClicked, label: 'Paling banyak diklik', max: maxClicks },
              ].map((group) => (
                <div key={group.key}>
                  <h3 className="font-semibold">{group.label}</h3>
                  <ol className="mt-4 grid gap-4">
                    {group.items.map((product) => {
                      const value = group.key === 'sold' ? product.soldCount : product.clickCount
                      return (
                        <li key={product.id}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="truncate font-medium">{product.name}</span>
                            <span className="shrink-0 font-bold">{value}</span>
                          </div>
                          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-danu-cream">
                            <div
                              className={`h-full rounded-full ${group.key === 'sold' ? 'bg-danu-orange' : 'bg-danu-green'}`}
                              style={{ width: `${Math.max(4, (value / group.max) * 100)}%` }}
                            />
                          </div>
                          <p className="mt-1 text-xs text-danu-muted">
                            Konversi klik → terjual {conversion(product)}%
                            {product.ratingCount
                              ? ` · ★ ${formatRating(product.ratingAverage)} (${product.ratingCount})`
                              : ''}
                          </p>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-12 grid gap-7 lg:grid-cols-[1.5fr_.7fr]">
          <section className="rounded-[2rem] border-2 border-danu-orange bg-white p-6 shadow-danu md:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-bold text-2xl">Ringkasan Produk</h2>
              <Button href="/penjual/produk-saya" tone="ghost">
                Lihat Semua
              </Button>
            </div>
            <div className="mt-6 grid gap-4">
              {products.slice(0, 4).map((product) => (
                <article
                  className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 rounded-2xl bg-danu-cream p-3"
                  key={product.id}
                >
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
                    <Image
                      alt={product.images[0].alt}
                      className="object-cover"
                      fill
                      sizes="5rem"
                      src={product.images[0].url}
                    />
                  </div>
                  <div>
                    <p className="font-bold">{product.name}</p>
                    <p className="mt-1 text-xs text-danu-muted">
                      Stok {product.stock} · {formatRupiah(product.price)}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs">
                    {product.status === 'preorder'
                      ? getPreorderState(product) === 'closed'
                        ? 'PO ditutup'
                        : 'PO dibuka'
                      : product.status === 'sold-out'
                        ? 'Habis'
                        : 'Tersedia'}
                  </span>
                </article>
              ))}
              {!products.length && (
                <StatusMessage>Belum ada produk. Mulai isi etalasemu.</StatusMessage>
              )}
            </div>
          </section>

          <aside className="rounded-[2rem] border-2 border-danu-green bg-danu-green p-6 text-danu-ink shadow-danu md:p-8">
            <p className="font-semibold text-xs uppercase tracking-danu text-danu-cream">
              Akses cepat
            </p>
            <h2 className="mt-3 font-black text-3xl">Apa yang mau kamu kelola?</h2>
            <div className="mt-7 grid gap-3">
              <Button href="/penjual/produk/tambah">Tambah Produk Baru</Button>
              <Button href="/penjual/produk-saya" tone="secondary">
                Kelola Produk
              </Button>
              <Button href="/penjual/pesanan" tone="dark">
                Cek Pesanan Masuk
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
