'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  getFavoriteIdsAction,
  toggleFavoriteAction,
  trackProductClickAction,
} from '@/app/(frontend)/actions'
import { CloseIcon, HeartIcon, SearchIcon } from '@/components/Icons'
import { RatingSummary } from '@/components/RatingStars'
import { ReviewsSection } from '@/components/ReviewsSection'
import { Button, Field, SelectField, StatusMessage } from '@/components/ui'
import {
  categoryLabels,
  facultyLabels,
  formatDeadline,
  formatRupiah,
  getPreorderState,
  sortLabels,
} from '@/lib/marketplace-shared'

const statusLabels = {
  available: 'Tersedia',
  preorder: 'Pre-Order',
  'sold-out': 'Habis',
}

const statusClasses = {
  available: 'bg-danu-green text-white',
  preorder: 'bg-danu-yellow text-danu-ink',
  'sold-out': 'bg-danu-red text-white',
}

function FavoriteButton({ active, onToggle, pending }) {
  return (
    <button
      aria-label={active ? 'Hapus dari favorit' : 'Tambah ke favorit'}
      className={`grid size-11 place-items-center rounded-full border-2 border-danu-orange bg-white transition hover:scale-105 focus-visible:outline-3 focus-visible:outline-danu-yellow ${active ? 'text-danu-orange' : 'text-danu-muted'}`}
      disabled={pending}
      onClick={onToggle}
      type="button"
    >
      <HeartIcon className={`size-5 ${active ? 'fill-current' : ''}`} />
    </button>
  )
}

function ProductCard({ favorite, onFavorite, onView, product }) {
  const [pending, startTransition] = useTransition()
  const preorder = getPreorderState(product)
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border-2 border-danu-orange bg-white shadow-danu transition hover:-translate-y-1 hover:shadow-danu-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-danu-light-green">
        <Image
          alt={product.images[0].alt}
          className="object-cover transition duration-500 group-hover:scale-105"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          src={product.images[0].url}
        />
        <div className="absolute right-3 top-3">
          <FavoriteButton
            active={favorite}
            onToggle={() => startTransition(onFavorite)}
            pending={pending}
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 font-semibold text-xs ${statusClasses[product.status]}`}
          >
            {statusLabels[product.status]}
            {preorder === 'open' ? ' Dibuka' : preorder === 'closed' ? ' Ditutup' : ''}
          </span>
          <span className="rounded-full bg-danu-light-green px-3 py-1 text-xs text-danu-ink">
            {categoryLabels[product.category]}
          </span>
          {product.isFeatured && (
            <span className="rounded-full bg-danu-ink px-3 py-1 font-semibold text-xs text-danu-yellow">
              ★ Unggulan
            </span>
          )}
        </div>
        <h3 className="mt-4 font-bold text-lg leading-snug text-danu-ink">{product.name}</h3>
        <div className="mt-1">
          <RatingSummary average={product.ratingAverage} count={product.ratingCount} />
        </div>
        <p className="mt-1 font-semibold text-danu-orange">{formatRupiah(product.price)}</p>
        <p className="mt-3 text-xs leading-5 text-danu-muted">
          {product.seller.name} · {facultyLabels[product.faculty]}
        </p>
        <p className="mt-2 text-xs text-danu-muted">
          Stok {product.stock}
          {product.preorderNote ? ` · ${product.preorderNote}` : ''}
        </p>
        {product.status === 'preorder' && product.preorderDeadline && (
          <p className="mt-1 text-xs font-semibold text-danu-orange-dark">
            {preorder === 'closed' ? 'PO berakhir' : 'PO sampai'}{' '}
            {formatDeadline(product.preorderDeadline)}
          </p>
        )}
        <Button className="mt-5 w-full" onClick={onView} tone="primary">
          Lihat Detail
        </Button>
      </div>
    </article>
  )
}

function ProductModal({ favorite, onClose, onFavorite, product }) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [pending, startTransition] = useTransition()
  const closeRef = useRef(null)
  const preorder = getPreorderState(product)
  const unavailable = product.status === 'sold-out' || preorder === 'closed'

  useEffect(() => {
    // Hitung klik detail untuk laporan penjual, kunci scroll, dukung tombol Escape.
    void trackProductClickAction(product.id)
    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [onClose, product.id])

  return (
    <div
      aria-label={`Detail ${product.name}`}
      aria-modal="true"
      className="fixed inset-0 z-50 grid place-items-center bg-danu-ink/65 p-3 backdrop-blur-sm md:p-6"
      onClick={(event) => event.target === event.currentTarget && onClose()}
      role="dialog"
    >
      <div className="modal-scrollbar relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-[2rem] border-4 border-danu-orange bg-danu-cream shadow-danu-lg">
        <button
          aria-label="Tutup detail produk"
          className="absolute right-4 top-4 z-20 grid size-11 place-items-center rounded-full bg-white text-danu-ink shadow-danu focus-visible:outline-3 focus-visible:outline-danu-yellow"
          onClick={onClose}
          ref={closeRef}
          type="button"
        >
          <CloseIcon className="size-6" />
        </button>
        <div className="grid lg:grid-cols-[1.05fr_.95fr]">
          <div className="bg-danu-light-green p-4 md:p-7">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-white">
              <Image
                alt={product.images[selectedImage].alt}
                className="object-cover"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                src={product.images[selectedImage].url}
              />
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {product.images.map((image, index) => (
                  <button
                    aria-label={`Lihat foto ${index + 1}`}
                    className={`relative aspect-square overflow-hidden rounded-2xl border-3 ${selectedImage === index ? 'border-danu-orange' : 'border-white'}`}
                    key={image.url}
                    onClick={() => setSelectedImage(index)}
                    type="button"
                  >
                    <Image
                      alt={image.alt}
                      className="object-cover"
                      fill
                      sizes="8rem"
                      src={image.url}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="p-6 md:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 font-semibold text-xs ${statusClasses[product.status]}`}
              >
                {statusLabels[product.status]}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-xs">
                {categoryLabels[product.category]}
              </span>
            </div>
            <h2 className="mt-5 pr-10 font-black text-3xl leading-tight md:text-4xl">
              {product.name}
            </h2>
            <p className="mt-3 font-bold text-2xl text-danu-orange">
              {formatRupiah(product.price)}
            </p>
            <div className="mt-2">
              <RatingSummary average={product.ratingAverage} count={product.ratingCount} />
            </div>
            {product.status === 'preorder' && (
              <div
                className={`mt-4 rounded-2xl border-2 px-4 py-3 text-sm ${preorder === 'closed' ? 'border-danu-red bg-danu-red-soft text-danu-red-dark' : 'border-danu-yellow bg-white'}`}
              >
                <strong>{preorder === 'closed' ? 'PO sudah ditutup.' : 'PO sedang dibuka.'}</strong>{' '}
                {product.preorderDeadline
                  ? `${preorder === 'closed' ? 'Berakhir' : 'Batas pemesanan'} ${formatDeadline(product.preorderDeadline)}.`
                  : 'Belum ada batas waktu.'}
              </div>
            )}
            <p className="mt-5 text-sm leading-7 text-danu-muted">{product.description}</p>
            <dl className="mt-7 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-white p-4">
                <dt className="text-danu-muted">Fakultas</dt>
                <dd className="mt-1 font-semibold">{facultyLabels[product.faculty]}</dd>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <dt className="text-danu-muted">Stok</dt>
                <dd className="mt-1 font-semibold">{product.stock} porsi</dd>
              </div>
              <div className="col-span-2 rounded-2xl bg-white p-4">
                <dt className="text-danu-muted">Penjual</dt>
                <dd className="mt-1 font-semibold">{product.seller.name}</dd>
                <p className="mt-1 text-xs leading-5 text-danu-muted">
                  {product.seller.description}
                </p>
              </div>
            </dl>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                className="flex-1"
                disabled={unavailable}
                href={unavailable ? undefined : `/pesanan/konfirmasi?product=${product.id}`}
              >
                {product.status === 'sold-out'
                  ? 'Stok Habis'
                  : preorder === 'closed'
                    ? 'PO Ditutup'
                    : 'Pesan Produk'}
              </Button>
              <FavoriteButton
                active={favorite}
                onToggle={() => startTransition(onFavorite)}
                pending={pending}
              />
            </div>
            <ReviewsSection productId={product.id} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProductExplorer({
  compact = false,
  defaultSort = 'sold',
  initialFavoriteIds = [],
  products,
  showFilters = true,
}) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [faculty, setFaculty] = useState('all')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState(defaultSort)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [favoriteIds, setFavoriteIds] = useState(new Set(initialFavoriteIds))
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')

  const closeModal = useCallback(() => setSelected(null), [])

  // Halaman katalog dibuat statis, jadi status favorit pengguna dimuat setelah halaman tampil.
  useEffect(() => {
    let active = true
    getFavoriteIdsAction()
      .then((ids) => {
        if (active && ids.length) setFavoriteIds((current) => new Set([...current, ...ids]))
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const min = minPrice ? Number(minPrice) : 0
    const max = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY
    const matches = products.filter((product) => {
      const matchesQuery =
        !normalized ||
        product.name.toLowerCase().includes(normalized) ||
        product.description.toLowerCase().includes(normalized) ||
        product.seller.name.toLowerCase().includes(normalized)
      return (
        matchesQuery &&
        product.price >= min &&
        product.price <= max &&
        (category === 'all' || product.category === category) &&
        (faculty === 'all' || product.faculty === faculty) &&
        (status === 'all' || product.status === status)
      )
    })
    const sorters = {
      newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.ratingAverage - a.ratingAverage || b.ratingCount - a.ratingCount,
      sold: (a, b) => b.soldCount - a.soldCount,
    }
    return [...matches].sort(sorters[sort])
  }, [category, faculty, maxPrice, minPrice, products, query, sort, status])

  const hasActiveFilters =
    Boolean(query || minPrice || maxPrice) ||
    category !== 'all' ||
    faculty !== 'all' ||
    status !== 'all' ||
    sort !== defaultSort
    const extraActive = [faculty !== 'all', status !== 'all', Boolean(minPrice), Boolean(maxPrice)].filter(Boolean).length
  const resetFilters = () => {
    setQuery('')
    setCategory('all')
    setFaculty('all')
    setStatus('all')
    setMinPrice('')
    setMaxPrice('')
    setSort(defaultSort)
  }

  const toggleFavorite = async (productId) => {
    const result = await toggleFavoriteAction(productId)
    if (result.loginRequired) {
      router.push('/masuk?next=/produk')
      return
    }
    if (result.ok) {
      setFavoriteIds((current) => {
        const next = new Set(current)
        result.active ? next.add(productId) : next.delete(productId)
        return next
      })
      setNotice(result.active ? 'Produk disimpan ke favorit.' : 'Produk dihapus dari favorit.')
      router.refresh()
    }
  }

  return (
    <>
            {showFilters && (
        <section className="mb-8 grid gap-4 rounded-[2rem] border-2 border-danu-green bg-white p-4 shadow-danu md:p-5">
          <div className="grid gap-3 md:grid-cols-[1fr_14rem]">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-danu-muted" />
              <input
                aria-label="Cari produk"
                className="min-h-12 w-full rounded-2xl border-2 border-danu-light-green bg-white pl-12 pr-4 text-sm outline-none transition placeholder:text-danu-muted focus:border-danu-green"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama produk atau penjual"
                type="search"
                value={query}
              />
            </div>
            <select
              aria-label="Urutkan"
              className="min-h-12 w-full rounded-2xl border-2 border-danu-light-green bg-white px-4 text-sm outline-none transition focus:border-danu-green"
              onChange={(event) => setSort(event.target.value)}
              value={sort}
            >
              {Object.entries(sortLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div aria-label="Kategori" className="flex gap-2 overflow-x-auto pb-1" role="group">
            {[['all', 'Semua'], ...Object.entries(categoryLabels)].map(([value, label]) => (
              <button
                aria-pressed={category === value}
                className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition ${
                  category === value
                    ? 'border-danu-orange bg-danu-orange text-white'
                    : 'border-danu-light-green bg-white text-danu-ink hover:border-danu-green'
                }`}
                key={value}
                onClick={() => setCategory(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          <details>
            <summary className="cursor-pointer text-sm font-semibold text-danu-orange">
              Filter lainnya{extraActive ? ` (${extraActive})` : ''}
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SelectField
                label="Fakultas"
                onChange={(event) => setFaculty(event.target.value)}
                value={faculty}
              >
                <option value="all">Semua fakultas</option>
                {Object.entries(facultyLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Status"
                onChange={(event) => setStatus(event.target.value)}
                value={status}
              >
                <option value="all">Semua status</option>
                <option value="available">Tersedia</option>
                <option value="preorder">Pre-Order</option>
                {/* <option value="sold-out">Habis</option> */}
              </SelectField>
              <Field
                inputMode="numeric"
                label="Harga minimum (Rp)"
                min={0}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="0"
                type="number"
                value={minPrice}
              />
              <Field
                inputMode="numeric"
                label="Harga maksimum (Rp)"
                min={0}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Tanpa batas"
                type="number"
                value={maxPrice}
              />
            </div>
          </details>

          <div className="flex items-center justify-between gap-3 text-sm text-danu-muted">
            <p aria-live="polite">{filtered.length} produk ditemukan</p>
            {hasActiveFilters && (
              <button
                className="font-semibold text-danu-orange hover:underline"
                onClick={resetFilters}
                type="button"
              >
                Reset filter
              </button>
            )}
          </div>
        </section>
      )}

      {notice && (
        <div className="mb-5">
          <StatusMessage tone="success">{notice}</StatusMessage>
        </div>
      )}

      {filtered.length > 0 ? (
        <div
          className={`grid gap-6 ${compact ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5' : 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}
        >
          {filtered.map((product) => (
            <ProductCard
              favorite={favoriteIds.has(product.id)}
              key={product.id}
              onFavorite={() => toggleFavorite(product.id)}
              onView={() => setSelected(product)}
              product={product}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border-2 border-dashed border-danu-green bg-white px-6 py-16 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-danu-light-green">
            <SearchIcon className="size-7 text-danu-green-dark" />
          </div>
          <h3 className="mt-5 font-bold text-xl">Belum ada produk yang cocok</h3>
          <p className="mt-2 text-sm text-danu-muted">
            Coba ubah kata kunci atau filter pencarianmu.
          </p>
          {hasActiveFilters && (
            <Button className="mt-6" onClick={resetFilters} tone="secondary" type="button">
              Reset filter
            </Button>
          )}
        </div>
      )}

      {selected && (
        <ProductModal
          favorite={favoriteIds.has(selected.id)}
          onClose={closeModal}
          onFavorite={() => toggleFavorite(selected.id)}
          product={selected}
        />
      )}
    </>
  )
}
