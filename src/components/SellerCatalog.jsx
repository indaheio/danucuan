'use client'

import Image from 'next/image'
import { useMemo, useState } from 'react'
import { CloseIcon, SearchIcon } from '@/components/Icons'
import { Button, Field, SelectField, StatusMessage } from '@/components/ui'
import { categoryLabels, facultyLabels, formatRupiah } from '@/lib/marketplace-shared'

const statusLabels = { available: 'Tersedia', preorder: 'Pre-Order', 'sold-out': 'Habis' }

export function SellerCatalog({ products }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [faculty, setFaculty] = useState('all')
  const [status, setStatus] = useState('all')
  const [selected, setSelected] = useState(null)
  const filtered = useMemo(
    () =>
      products.filter(
        (product) =>
          (!query ||
            `${product.name} ${product.seller.name}`.toLowerCase().includes(query.toLowerCase())) &&
          (category === 'all' || product.category === category) &&
          (faculty === 'all' || product.faculty === faculty) &&
          (status === 'all' || product.status === status),
      ),
    [category, faculty, products, query, status],
  )

  return (
    <>
      <section className="rounded-[2rem] border-2 border-danu-green bg-white p-5 shadow-danu md:p-7">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-[2.7rem] size-5 text-danu-muted" />
            <Field
              className="pl-12"
              label="Cari produk"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Produk atau penjual"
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
          <SelectField label="Fakultas" onChange={(event) => setFaculty(event.target.value)}>
            <option value="all">Semua fakultas</option>
            {Object.entries(facultyLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField label="Status" onChange={(event) => setStatus(event.target.value)}>
            <option value="all">Semua status</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>
      </section>

      <p className="my-6 text-sm text-danu-muted">{filtered.length} produk ditemukan</p>
      {filtered.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <article
              className="overflow-hidden rounded-3xl border-2 border-danu-orange bg-white shadow-danu"
              key={product.id}
            >
              <div className="relative aspect-[4/3] bg-danu-light-green">
                <Image
                  alt={product.images[0].alt}
                  className="object-cover"
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  src={product.images[0].url}
                />
              </div>
              <div className="p-5">
                <span className="rounded-full bg-danu-light-green px-3 py-1 text-xs">
                  {statusLabels[product.status]}
                </span>
                <h2 className="mt-4 font-bold text-xl">{product.name}</h2>
                <p className="mt-1 font-semibold text-danu-orange">{formatRupiah(product.price)}</p>
                <p className="mt-3 text-xs text-danu-muted">
                  {product.seller.name} · {facultyLabels[product.faculty]}
                </p>
                <Button className="mt-5 w-full" onClick={() => setSelected(product)}>
                  Lihat Detail
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <StatusMessage>Belum ada produk yang cocok dengan filter ini.</StatusMessage>
      )}

      {selected && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-danu-ink/70 p-4"
          role="dialog"
        >
          <div className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border-4 border-danu-orange bg-danu-cream shadow-danu-lg md:grid-cols-2">
            <Button
              aria-label="Tutup detail"
              className="absolute right-4 top-4 z-10 size-11 p-0"
              onClick={() => setSelected(null)}
              tone="dark"
            >
              <CloseIcon className="size-5" />
            </Button>
            <div className="relative min-h-80 bg-danu-light-green">
              <Image
                alt={selected.images[0].alt}
                className="object-cover"
                fill
                sizes="50vw"
                src={selected.images[0].url}
              />
            </div>
            <div className="p-7 md:p-10">
              <p className="font-semibold text-xs uppercase tracking-danu text-danu-orange">
                {categoryLabels[selected.category]} · {statusLabels[selected.status]}
              </p>
              <h2 className="mt-4 pr-10 font-black text-3xl">{selected.name}</h2>
              <p className="mt-3 font-bold text-2xl text-danu-orange">
                {formatRupiah(selected.price)}
              </p>
              <p className="mt-5 text-sm leading-7 text-danu-muted">{selected.description}</p>
              <div className="mt-6 rounded-2xl bg-white p-4 text-sm">
                <p className="font-bold">{selected.seller.name}</p>
                <p className="mt-1 text-danu-muted">
                  {facultyLabels[selected.faculty]} · Stok {selected.stock}
                </p>
              </div>
              <Button className="mt-6 w-full" href="/penjual/masuk">
                Jual Produkmu Juga
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
