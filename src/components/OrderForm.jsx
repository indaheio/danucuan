'use client'

import Image from 'next/image'
import { useRef, useState, useTransition } from 'react'
import { createOrderAction } from '@/app/(frontend)/actions'
import { MinusIcon, PlusIcon } from '@/components/Icons'
import { Button, Field, StatusMessage } from '@/components/ui'
import { formatRupiah } from '@/lib/marketplace-shared'
// import { buyerToSellerMessage, whatsappNumber } from '@/lib/whatsapp'
import {
  WHATSAPP_MAX_DIGITS,
  WHATSAPP_PATTERN,
  buyerToSellerMessage,
  whatsappNumber,
} from '@/lib/whatsapp'

function Row({ children, label }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-x-3 py-2 text-sm">
      <span className="text-danu-muted">{label}</span>
      <span className="break-words font-semibold">{children}</span>
    </div>
  )
}

export function OrderForm({ product, user }) {
  const [quantity, setQuantity] = useState(1)
  const [result, setResult] = useState(null)
  const [pending, startTransition] = useTransition()
  const checkoutKey = useRef(null)

  if (result?.ok && result.order) {
    const message = buyerToSellerMessage({
      buyerName: result.order.buyerName,
      buyerWhatsApp: result.order.buyerWhatsApp,
      code: result.order.code,
      productName: result.order.productName,
      quantity: result.order.quantity,
      sellerName: result.order.sellerName,
      totalLabel: formatRupiah(result.order.total),
    })
    const orderedAt = new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeZone: 'Asia/Jakarta',
      timeZone: 'Asia/Jakarta',
    }).format(new Date(result.at ?? Date.now()))

    return (
      <div className="w-full rounded-[2rem] border-3 border-danu-green bg-white p-6 shadow-danu-lg md:p-10">
        <div className="flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-danu-light-green font-black text-3xl text-danu-green-dark">
            ✓
          </div>
          <div>
            <h2 className="font-black text-2xl">Pesanan berhasil dibuat</h2>
            <p className="mt-1 text-sm text-danu-muted">
              Kirim kode ini ke penjual agar pesanan divalidasi.
            </p>
          </div>
        </div>

        <div className="my-7 border-t-2 border-dashed border-danu-green" />

        <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          <div>
            <p className="mb-2 font-black text-lg">Detail pesanan</p>
            <Row label="Kode">
              <span className="font-black text-danu-orange">{result.order.code}</span>
            </Row>
            <Row label="Waktu">{orderedAt}</Row>
            <Row label="Pembeli">{result.order.buyerName}</Row>
            <Row label="Penjual">{result.order.sellerName}</Row>
            <Row label="Status">
              <span className="inline-block rounded-full bg-danu-yellow px-3 py-1 text-xs font-semibold text-danu-ink">
                Menunggu konfirmasi
              </span>
            </Row>
          </div>
          <div>
            <p className="mb-2 font-black text-lg">Detail produk</p>
            <Row label="Produk">{result.order.productName}</Row>
            <Row label="Jumlah">{result.order.quantity}</Row>
            <Row label="Total">
              <span className="font-black text-danu-orange">{formatRupiah(result.order.total)}</span>
            </Row>
          </div>
        </div>

        <div className="my-7 border-t-2 border-dashed border-danu-green" />

        <Button
          className="w-full"
          href={`https://wa.me/${whatsappNumber(result.order.sellerWhatsApp)}?text=${message}`}
        >
          Konfirmasi via WhatsApp
        </Button>
      </div>
    )
  }

  const submit = (formData) => {
    formData.set('productId', product.id)
    formData.set('quantity', String(quantity))
    checkoutKey.current ??= crypto.randomUUID()
    formData.set('checkoutKey', checkoutKey.current)
    startTransition(async () => {
      const response = await createOrderAction(formData)
      setResult({ ...response, at: new Date().toISOString() })
    })
  }

  return (
    <form action={submit} className="grid gap-5">
      <div>
        <h1 className="font-black text-3xl">Konfirmasi pesanan</h1>
        <p className="mt-2 text-sm text-danu-muted">
          Cek produk dan jumlahnya, lalu buat kode pesanan untuk dikirim ke penjual.
        </p>
      </div>

      <div className="flex gap-4 rounded-3xl border-2 border-danu-green bg-white p-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-danu-light-green">
          <Image
            alt={product.images[0].alt}
            className="object-cover"
            fill
            sizes="6rem"
            src={product.images[0].url}
          />
        </div>
        <div>
          <p className="font-bold text-lg">{product.name}</p>
          <p className="mt-1 font-semibold text-danu-orange">{formatRupiah(product.price)}</p>
          <p className="mt-2 text-xs text-danu-muted">Stok tersedia: {product.stock}</p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Jumlah pesanan</p>
        <div className="inline-flex items-center gap-4 rounded-full border-2 border-danu-green bg-white p-1.5">
          <button
            aria-label="Kurangi jumlah"
            className="grid size-10 place-items-center rounded-full bg-danu-light-green"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            type="button"
          >
            <MinusIcon className="size-5" />
          </button>
          <span className="min-w-8 text-center font-bold">{quantity}</span>
          <button
            aria-label="Tambah jumlah"
            className="grid size-10 place-items-center rounded-full bg-danu-light-green"
            onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
            type="button"
          >
            <PlusIcon className="size-5" />
          </button>
        </div>
      </div>

      {user ? (
        <>
          <StatusMessage>
            Data pembeli otomatis: <strong>{user.name}</strong>
            {user.whatsapp ? ` · ${user.whatsapp}` : ''}
          </StatusMessage>
          {!user.whatsapp && (
            <Field
              inputMode="numeric"
              maxLength={WHATSAPP_MAX_DIGITS}
              pattern={WHATSAPP_PATTERN}
              title="Nomor WhatsApp 10-13 digit angka"
              label="Nomor WhatsApp pemesan"
              name="guestWhatsApp"
              placeholder="08xxxxxxxxxx"
              required
            />
          )}
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama pemesan" name="guestName" placeholder="Nama lengkap" required />
          <Field
            inputMode="numeric"
            maxLength={WHATSAPP_MAX_DIGITS}
            pattern={WHATSAPP_PATTERN}
            title="Nomor WhatsApp 10-13 digit angka"
            label="Nomor WhatsApp pemesan"
            name="guestWhatsApp"
            placeholder="08xxxxxxxxxx"
            required
          />
        </div>
      )}

      <div className="flex items-center justify-between border-t-2 border-danu-light-green pt-4">
        <span className="text-sm text-danu-muted">Total</span>
        <strong className="font-black text-2xl text-danu-orange">
          {formatRupiah(product.price * quantity)}
        </strong>
      </div>

      {result?.error && <StatusMessage tone="error">{result.error}</StatusMessage>}
      <Button className="w-full" disabled={pending || product.stock < 1} type="submit">
        {pending ? 'Membuat pesanan...' : 'Buat Pesanan'}
      </Button>
    </form>
  )
}