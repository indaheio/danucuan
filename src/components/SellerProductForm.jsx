'use client'

import Image from 'next/image'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  createSellerProductAction,
  updateSellerProductAction,
} from '@/app/(frontend)/penjual/actions'
import { Button, Field, SelectField, StatusMessage, TextareaField } from '@/components/ui'
import { facultyLabels } from '@/lib/marketplace-shared'

const initialState = { ok: false }

const toWibInputValue = (iso) =>
  new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16)

export function SellerProductForm({ faculty, product }) {
  const router = useRouter()
  const action = product
    ? updateSellerProductAction.bind(null, product.id)
    : createSellerProductAction
  const [state, formAction, pending] = useActionState(action, initialState)

  useEffect(() => {
    if (state.ok) {
      router.push('/penjual/produk-saya')
      router.refresh()
    }
  }, [router, state.ok])

  const image =
    product && product.images?.[0] && typeof product.images[0] === 'object'
      ? product.images[0]
      : null

  return (
    <form
      action={formAction}
      className="grid gap-7 rounded-[2rem] border-3 border-danu-orange bg-white p-6 shadow-danu-lg md:p-9"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field
          defaultValue={product?.name}
          label="Nama produk"
          maxLength={80}
          name="name"
          required
        />
        <Field
          defaultValue={product?.price}
          label="Harga"
          min={1000}
          name="price"
          required
          step={500}
          type="number"
        />
      </div>
      <TextareaField
        defaultValue={product?.description}
        label="Deskripsi produk"
        maxLength={600}
        minLength={10}
        name="description"
        required
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <SelectField defaultValue={product?.category} label="Kategori" name="category" required>
          <option value="makanan">Makanan</option>
          <option value="minuman">Minuman</option>
          <option value="camilan">Camilan</option>
          <option value="dessert">Dessert</option>
        </SelectField>
        <Field
          defaultValue={product?.stock ?? 0}
          label="Stok"
          min={0}
          name="stock"
          required
          type="number"
        />
        <SelectField defaultValue={product?.condition ?? 'fresh'} label="Kondisi" name="condition">
          <option value="fresh">Dibuat Segar</option>
          <option value="ready-to-eat">Siap Saji</option>
          <option value="packaged">Kemasan</option>
        </SelectField>
        <SelectField
          defaultValue={product?.status ?? 'available'}
          label="Ketersediaan"
          name="status"
        >
          <option value="available">Tersedia</option>
          <option value="preorder">Pre-Order</option>
          <option value="sold-out">Habis</option>
        </SelectField>
      </div>
      <Field label="Fakultas" readOnly value={facultyLabels[faculty]} />
      <div className="grid gap-5 rounded-3xl border-2 border-danu-yellow bg-danu-cream p-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <p className="font-bold">Pengaturan Pre-Order</p>
          <p className="mt-1 text-xs leading-5 text-danu-muted">
            Berlaku jika ketersediaan diatur ke Pre-Order. Pesanan baru otomatis ditolak setelah PO
            ditutup atau batas waktu terlewati.
          </p>
        </div>
        <label className="flex items-center gap-3 rounded-2xl bg-white p-4 text-sm font-semibold">
          <input
            className="size-5 accent-danu-orange"
            defaultChecked={product?.preorderOpen ?? true}
            name="preorderOpen"
            type="checkbox"
          />
          PO sedang dibuka
        </label>
        <Field
          defaultValue={product?.preorderDeadline ? toWibInputValue(product.preorderDeadline) : ''}
          label="Batas waktu PO (WIB)"
          name="preorderDeadline"
          type="datetime-local"
        />
      </div>
      <Field
        defaultValue={product?.preorderNote ?? ''}
        label="Catatan pre-order / pengambilan"
        maxLength={100}
        name="preorderNote"
        placeholder="Contoh: Ambil Jumat pukul 12.00"
      />
      <div className="grid gap-4 rounded-3xl bg-danu-cream p-5 md:grid-cols-[1fr_auto] md:items-center">
        <Field
          accept="image/*"
          label={product ? 'Tambah foto baru (opsional)' : 'Foto produk'}
          multiple
          name="images"
          required={!product}
          type="file"
        />
        {image?.url && (
          <div className="relative size-24 overflow-hidden rounded-2xl border-2 border-danu-orange bg-white">
            <Image alt={image.alt} className="object-cover" fill sizes="6rem" src={image.url} />
          </div>
        )}
      </div>
      <label className="flex items-center gap-3 rounded-2xl border-2 border-danu-light-green p-4 text-sm font-semibold">
        <input
          className="size-5 accent-danu-orange"
          defaultChecked={product?.isActive ?? true}
          name="isActive"
          type="checkbox"
        />
        Tampilkan produk di marketplace
      </label>
      {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button href="/penjual/produk-saya" tone="ghost">
          Batal
        </Button>
        <Button disabled={pending} type="submit">
          {pending ? 'Menyimpan...' : product ? 'Simpan Perubahan' : 'Tambahkan Produk'}
        </Button>
      </div>
    </form>
  )
}
