import { notFound, redirect } from 'next/navigation'
import { OrderStatusControls } from '@/components/SellerOrders'
import { Button, SectionHeading } from '@/components/ui'
import { formatRupiah } from '@/lib/marketplace-shared'
import { processingLabels, validationLabels } from '@/lib/order-status'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerOrder } from '@/lib/seller-marketplace'
import { sellerToBuyerMessage, whatsappNumber } from '@/lib/whatsapp'

export default async function SellerOrderDetailPage({ params }) {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  const { id } = await params
  const order = await getSellerOrder(user, id)
  if (!order) notFound()
  const whatsapp = whatsappNumber(order.buyerWhatsApp)
  const message = sellerToBuyerMessage({
    buyerName: order.buyerName,
    buyerWhatsApp: order.buyerWhatsApp,
    code: order.orderCode,
    processingLabel: processingLabels[order.processingStatus],
    productName: order.productName,
    quantity: order.quantity,
    sellerName: user.storeName,
    totalLabel: formatRupiah(order.total),
    validationLabel: validationLabels[order.status],
  })

  return (
    <div className="px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          align="left"
          description="Periksa kontak pembeli, rincian pembelian, dan perbarui alur pengerjaan."
          title="Detail Pesanan"
        />
        <div className="mt-10 grid gap-7 lg:grid-cols-[1.15fr_.85fr]">
          <section className="rounded-[2rem] border-3 border-danu-orange bg-white p-6 shadow-danu-lg md:p-9">
            <h2 className="font-bold text-2xl">Rincian pembelian</h2>
            <dl className="mt-6 grid gap-4 text-sm">
              <div className="rounded-2xl bg-danu-cream p-4">
                <dt className="text-danu-muted">Kode pesanan</dt>
                <dd className="mt-1 font-bold font-mono text-lg">{order.orderCode}</dd>
              </div>
              <div className="rounded-2xl bg-danu-cream p-4">
                <dt className="text-danu-muted">Produk</dt>
                <dd className="mt-1 font-bold text-lg">{order.productName}</dd>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-danu-cream p-4">
                  <dt className="text-danu-muted">Harga satuan</dt>
                  <dd className="mt-1 font-semibold">{formatRupiah(order.unitPrice)}</dd>
                </div>
                <div className="rounded-2xl bg-danu-cream p-4">
                  <dt className="text-danu-muted">Jumlah</dt>
                  <dd className="mt-1 font-semibold">{order.quantity}</dd>
                </div>
                <div className="rounded-2xl bg-danu-light-green p-4">
                  <dt className="text-danu-muted">Total</dt>
                  <dd className="mt-1 font-bold">{formatRupiah(order.total)}</dd>
                </div>
              </div>
              <div className="rounded-2xl bg-danu-cream p-4">
                <dt className="text-danu-muted">Dibuat pada</dt>
                <dd className="mt-1 font-semibold">
                  {new Intl.DateTimeFormat('id-ID', {
                    dateStyle: 'long',
                    timeZone: 'Asia/Jakarta',
                  }).format(new Date(order.createdAt))}
                </dd>
              </div>
            </dl>
          </section>
          <aside className="grid content-start gap-6">
            <section className="rounded-[2rem] border-2 border-danu-green bg-danu-green p-6 shadow-danu md:p-8">
              <p className="font-semibold text-xs uppercase tracking-danu text-danu-cream">
                Kontak Pembeli
              </p>
              <h2 className="mt-3 font-black text-3xl">{order.buyerName}</h2>
              <p className="mt-2 text-sm">{order.buyerWhatsApp}</p>
              <Button
                className="mt-6 w-full"
                href={`https://wa.me/${whatsapp}?text=${message}`}
                tone="dark"
              >
                Hubungi via WhatsApp
              </Button>
            </section>
            <section className="rounded-[2rem] border-2 border-danu-orange bg-white p-6 shadow-danu md:p-8">
              <h2 className="font-bold text-xl">Status pesanan</h2>
              <div className="mt-5">
                <OrderStatusControls order={order} />
              </div>
            </section>
            <Button href="/penjual/pesanan" tone="ghost">
              Kembali ke Pesanan
            </Button>
          </aside>
        </div>
      </div>
    </div>
  )
}