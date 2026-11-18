'use client'

import Image from 'next/image'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteSellerProductAction } from '@/app/(frontend)/penjual/actions'
import { SearchIcon } from '@/components/Icons'
import { Button, Field, SelectField, StatusMessage } from '@/components/ui'
import { categoryLabels, formatRupiah } from '@/lib/marketplace-shared'

export function SellerProductsManager({ products }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const filtered = useMemo(
    () =>
      products.filter(
        (product) =>
          (!query || product.name.toLowerCase().includes(query.toLowerCase())) &&
          (category === 'all' || product.category === category) &&
          (status === 'all' || product.status === status),
      ),
    [category, products, query, status],
  )

  const removeProduct = () => {
    if (!pendingDelete) return
    startTransition(async () => {
      const result = await deleteSellerProductAction(pendingDelete.id)
      if (result.ok) {
        setNotice(result.message ?? 'Produk dihapus.')
        setPendingDelete(null)
        router.refresh()
      } else {
        setError(result.error ?? 'Produk tidak dapat dihapus.')
      }
    })
  }

  return (
    <>
      <section className="rounded-[2rem] border-2 border-danu-green bg-white p-5 shadow-danu md:p-7">
        <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-[2.7rem] size-5 text-danu-muted" />
            <Field
              className="pl-12"
              label="Cari produkmu"
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              value={query}
            />
          </div>
          <SelectField label="Kategori" onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Semua kategori</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField label="Status" onChange={(event) => setStatus(event.target.value)}>
            <option value="all">Semua status</option>
            <option value="available">Tersedia</option>
            <option value="preorder">Pre-Order</option>
            <option value="sold-out">Habis</option>
          </SelectField>
          <Button href="/penjual/produk/tambah">Tambah Produk</Button>
        </div>
      </section>
      {notice && (
        <div className="mt-5">
          <StatusMessage tone="success">{notice}</StatusMessage>
        </div>
      )}
      {error && (
        <div className="mt-5">
          <StatusMessage tone="error">{error}</StatusMessage>
        </div>
      )}
      <div className="mt-7 grid gap-5">
        {filtered.map((product) => (
          <article
            className="grid gap-5 rounded-3xl border-2 border-danu-orange bg-white p-4 shadow-danu md:grid-cols-[8rem_1fr_auto] md:items-center"
            key={product.id}
          >
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-danu-light-green">
              <Image
                alt={product.images[0].alt}
                className="object-cover"
                fill
                sizes="8rem"
                src={product.images[0].url}
              />
            </div>
            <div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-danu-light-green px-3 py-1">
                  {categoryLabels[product.category]}
                </span>
                <span className="rounded-full bg-danu-yellow px-3 py-1">{product.status}</span>
              </div>
              <h2 className="mt-3 font-bold text-xl">{product.name}</h2>
              <p className="mt-1 font-semibold text-danu-orange">{formatRupiah(product.price)}</p>
              <p className="mt-2 text-sm text-danu-muted">
                Stok {product.stock} · Terjual {product.soldCount}
              </p>
            </div>
            <div className="flex gap-2 md:flex-col">
              <Button href={`/penjual/produk/${product.id}/edit`} tone="secondary">
                Edit
              </Button>
              <Button onClick={() => setPendingDelete(product)} tone="ghost">
                Hapus
              </Button>
            </div>
          </article>
        ))}
        {!filtered.length && (
          <StatusMessage>Belum ada produk yang cocok dengan filter.</StatusMessage>
        )}
      </div>
      {pendingDelete && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-danu-ink/70 p-4"
          role="dialog"
        >
          <div className="w-full max-w-md rounded-[2rem] border-4 border-danu-orange bg-white p-7 shadow-danu-lg">
            <p className="font-black text-2xl">Hapus produk?</p>
            <p className="mt-3 text-sm leading-7 text-danu-muted">
              {pendingDelete.name} akan dihapus permanen dari etalasemu.
            </p>
            <div className="mt-7 flex justify-end gap-3">
              <Button onClick={() => setPendingDelete(null)} tone="ghost">
                Batal
              </Button>
              <Button disabled={isPending} onClick={removeProduct}>
                {isPending ? 'Menghapus...' : 'Ya, Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
