'use client'

import Image from 'next/image'
import { useRef, useState, useTransition } from 'react'
import { createOrderAction } from '@/app/(frontend)/actions'
import { MinusIcon, PlusIcon } from '@/components/Icons'
import { Button, Field, StatusMessage } from '@/components/ui'
import { formatRupiah } from '@/lib/marketplace-shared'
import { buyerToSellerMessage, whatsappNumber } from '@/lib/whatsapp'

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
    return (
      <div className="rounded-[2rem] border-3 border-danu-green bg-white p-6 text-center shadow-danu-lg md:p-10">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-danu-light-green font-black text-3xl text-danu-green-dark">
          ✓
        </div>
        <p className="mt-6 font-semibold text-xs uppercase tracking-danu text-danu-orange">
          Pesanan berhasil dibuat
        </p>
        <h2 className="mt-3 font-black text-3xl">Simpan kode pesananmu</h2>
        <div className="mx-auto mt-6 max-w-md rounded-3xl bg-danu-cream p-6">
          <p className="text-sm text-danu-muted">Kode Pesanan</p>
          <p className="mt-2 font-black text-3xl text-danu-orange">{result.order.code}</p>
          <div className="mt-5 grid gap-2 text-left text-sm">
            <p>
              <span className="text-danu-muted">Produk:</span> {result.order.productName}
            </p>
            <p>
              <span className="text-danu-muted">Jumlah:</span> {result.order.quantity}
            </p>
            <p>
              <span className="text-danu-muted">Total:</span> {formatRupiah(result.order.total)}
            </p>
          </div>
        </div>
        <Button
          className="mt-7 w-full sm:w-auto"
          href={`https://wa.me/${whatsappNumber(result.order.sellerWhatsApp)}?text=${message}`}
        >
          Konfirmasi via WhatsApp
        </Button>
        <p className="mt-4 text-xs leading-5 text-danu-muted">
          Kirim kode ini kepada penjual agar pesanan dapat divalidasi.
        </p>
      </div>
    )
  }

  const submit = (formData) => {
    formData.set('productId', product.id)
    formData.set('quantity', String(quantity))
    checkoutKey.current ??= crypto.randomUUID()
    formData.set('checkoutKey', checkoutKey.current)
    startTransition(async () => setResult(await createOrderAction(formData)))
  }

  return (
    <form action={submit} className="grid gap-6">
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
              inputMode="tel"
              label="Nomor WhatsApp untuk pesanan"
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
            inputMode="tel"
            label="Nomor WhatsApp"
            name="guestWhatsApp"
            placeholder="08xxxxxxxxxx"
            required
          />
        </div>
      )}

      <div className="flex items-center justify-between rounded-3xl bg-danu-ink p-5 text-white">
        <span className="text-sm text-white/70">Total pembayaran</span>
        <strong className="font-black text-2xl text-danu-yellow">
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
