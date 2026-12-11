import { notFound, redirect } from 'next/navigation'
import { Button, SectionHeading } from '@/components/ui'
import { appAuth } from '@/lib/app-auth'
import { formatRupiah } from '@/lib/marketplace-shared'
import {
  processingClasses,
  processingLabels,
  validationClasses,
  validationLabels,
} from '@/lib/order-status'
import { getPayloadClient } from '@/lib/payload'
import { buyerToSellerMessage, whatsappNumber } from '@/lib/whatsapp'

export default async function OrderDetailsPage({ params }) {
  const user = await appAuth.currentUser()
  const { id } = await params
  if (!user) redirect(`/masuk?next=/pesanan/${id}`)

  const payload = await getPayloadClient()
  let order
  try {
    order = await payload.findByID({
      collection: 'orders',
      depth: 2,
      id,
      overrideAccess: false,
      user,
    })
  } catch {
    notFound()
  }

  const message = buyerToSellerMessage({
    buyerName: order.buyerName,
    buyerWhatsApp: order.buyerWhatsApp,
    code: order.orderCode,
    productName: order.productName,
    quantity: order.quantity,
    sellerName: order.sellerName,
    totalLabel: formatRupiah(order.total),
  })

  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl">
        <SectionHeading align="left" eyebrow="Detail pesanan" title={order.orderCode} />
        <div className="mt-8 overflow-hidden rounded-[2rem] border-3 border-danu-orange bg-white shadow-danu-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-danu-cream p-6">
            <div>
              <p className="text-sm text-danu-muted">Status validasi</p>
              <p
                className={`mt-2 inline-flex rounded-full px-4 py-2 font-semibold text-sm ${validationClasses[order.status]}`}
              >
                {validationLabels[order.status]}
              </p>
            </div>
            <div>
              <p className="text-sm text-danu-muted">Status proses</p>
              <p
                className={`mt-2 inline-flex rounded-full px-4 py-2 font-semibold text-sm ${processingClasses[order.processingStatus]}`}
              >
                {processingLabels[order.processingStatus]}
              </p>
            </div>
            <p className="text-sm text-danu-muted">
              {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(
                new Date(order.createdAt),
              )}
            </p>
          </div>
          <div className="grid gap-8 p-6 md:grid-cols-2 md:p-9">
            <div>
              <h2 className="font-bold text-xl">Informasi Pesanan</h2>
              <dl className="mt-5 grid gap-4 text-sm">
                <div>
                  <dt className="text-danu-muted">Produk</dt>
                  <dd className="mt-1 font-semibold">{order.productName}</dd>
                </div>
                <div>
                  <dt className="text-danu-muted">Jumlah</dt>
                  <dd className="mt-1 font-semibold">{order.quantity} produk</dd>
                </div>
                <div>
                  <dt className="text-danu-muted">Total Pembayaran</dt>
                  <dd className="mt-1 font-black text-2xl text-danu-orange">
                    {formatRupiah(order.total)}
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <h2 className="font-bold text-xl">Informasi Penjual</h2>
              <dl className="mt-5 grid gap-4 text-sm">
                <div>
                  <dt className="text-danu-muted">Nama Penjual</dt>
                  <dd className="mt-1 font-semibold">{order.sellerName}</dd>
                </div>
                <div>
                  <dt className="text-danu-muted">WhatsApp</dt>
                  <dd className="mt-1 font-semibold">{order.sellerWhatsApp || '-'}</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="border-t-2 border-danu-light-green p-6 md:p-9">
            {order.sellerWhatsApp ? (
              <Button
                className="w-full"
                href={`https://wa.me/${whatsappNumber(order.sellerWhatsApp)}?text=${message}`}
              >
                Konfirmasi via WhatsApp
              </Button>
            ) : (
              <p className="text-center text-sm text-danu-muted">Penjual belum mencantumkan nomor WhatsApp. Tunggu penjual menghubungimu.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
