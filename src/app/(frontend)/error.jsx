'use client'

import { Button } from '@/components/ui'

export default function ErrorPage({ reset }) {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col items-center justify-center px-5 py-16 text-center">
      <div className="grid size-20 place-items-center rounded-full bg-danu-red-soft font-black text-3xl text-danu-red-dark">
        !
      </div>
      <h1 className="mt-6 font-black text-3xl">Ada yang belum matang</h1>
      <p className="mt-3 text-sm leading-7 text-danu-muted">
        Terjadi kendala saat memuat halaman. Coba lagi atau kembali ke beranda.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Coba Lagi</Button>
        <Button href="/" tone="secondary">
          Ke Beranda
        </Button>
      </div>
    </div>
  )
}
