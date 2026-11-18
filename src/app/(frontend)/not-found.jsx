import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col items-center justify-center px-8 py-16 text-center">
      <div className="grid size-20 place-items-center rounded-full bg-danu-light-green font-black text-2xl text-danu-green-dark">
        404
      </div>
      <h1 className="mt-6 font-black text-3xl">Halaman tidak ditemukan</h1>
      <p className="mt-4 text-danu-muted">Halaman atau pesanan yang kamu cari tidak tersedia.</p>
      <Link
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-danu-orange px-6 font-semibold text-sm text-white hover:bg-danu-orange-dark"
        href="/"
      >
        Kembali ke Beranda
      </Link>
    </div>
  )
}
