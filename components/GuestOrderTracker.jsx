'use client'

import { useActionState } from 'react'
import { trackGuestOrderAction } from '@/app/(frontend)/actions'
import { Button, Field, StatusMessage } from '@/components/ui'
import { formatRupiah } from '@/lib/marketplace-shared'
import {
  processingClasses,
  processingLabels,
  validationClasses,
  validationLabels,
} from '@/lib/order-status'
import { buyerToSellerMessage, whatsappNumber } from '@/lib/whatsapp'

const initialState = { ok: false }

export function GuestOrderTracker() {
  const [state, action, pending] = useActionState(trackGuestOrderAction, initialState)
  const order = state.order

  return (
    <div className="grid gap-7">
      <form
        action={action}
        className="grid gap-5 rounded-[2rem] border-3 border-danu-orange bg-white p-6 shadow-danu-lg md:p-9"
      >
        <Field
          autoCapitalize="characters"
          label="Kode pesanan"
          name="orderCode"
          pattern="DNC-[A-Fa-f0-9]{8}"
          placeholder="DNC-XXXXXXXX"
          required
        />
        <Field
          inputMode="tel"
          label="Nomor WhatsApp pemesan"
          maxLength={13}
          name="buyerWhatsApp"
          placeholder="Nomor yang dipakai saat memesan"
          required
        />
        {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
        <Button disabled={pending} type="submit">
          {pending ? 'Mencari pesanan...' : 'Lacak Pesanan'}
        </Button>
      </form>

      {order && (
        <section className="overflow-hidden rounded-[2rem] border-3 border-danu-green bg-white shadow-danu-lg">
          <div className="bg-danu-cream p-6 md:p-8">
            <p className="text-sm text-danu-muted">Kode pesanan</p>
            <h2 className="mt-2 font-black text-3xl text-danu-orange">{order.code}</h2>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className={`rounded-full px-3 py-1 ${validationClasses[order.status]}`}>
                {validationLabels[order.status]}
              </span>
              <span
                className={`rounded-full px-3 py-1 ${processingClasses[order.processingStatus]}`}
              >
                {processingLabels[order.processingStatus]}
              </span>
            </div>
          </div>
          <div className="grid gap-6 p-6 md:grid-cols-2 md:p-8">
            <div>
              <p className="text-sm text-danu-muted">Produk</p>
              <p className="mt-1 font-bold text-xl">{order.productName}</p>
              <p className="mt-3 text-sm text-danu-muted">
                {order.quantity} produk · {formatRupiah(order.total)}
              </p>
            </div>
            <div>
              <p className="text-sm text-danu-muted">Penjual</p>
              <p className="mt-1 font-bold text-xl">{order.sellerName}</p>
              <p className="mt-3 text-sm text-danu-muted">
                Dibuat{' '}
                {new Intl.DateTimeFormat('id-ID', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(order.createdAt))}
              </p>
            </div>
          </div>
          <div className="border-t-2 border-danu-light-green p-6 md:p-8">
            {order.sellerWhatsApp ? (
              <Button
                className="w-full"
                href={`https://wa.me/${whatsappNumber(order.sellerWhatsApp)}?text=${buyerToSellerMessage(
                  {
                    buyerName: order.buyerName,
                    buyerWhatsApp: order.buyerWhatsApp,
                    code: order.code,
                    productName: order.productName,
                    quantity: order.quantity,
                    sellerName: order.sellerName,
                    totalLabel: formatRupiah(order.total),
                  },
                )}`}
              >
                Hubungi Penjual via WhatsApp
              </Button>
            ) : (
              <p className="text-center text-sm text-danu-muted">Penjual belum mencantumkan nomor WhatsApp. Tunggu penjual menghubungimu.</p>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
