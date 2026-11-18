import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui'

export function Brand({ href = '/' }) {
  return (
    <Link className="inline-flex items-center gap-3 text-white" href={href}>
      <span className="grid size-11 place-items-center rounded-xl bg-danu-yellow">
        <Image alt="" height={34} src="/assets/logo.svg" unoptimized width={26} />
      </span>
      <span className="font-black text-xl tracking-tight md:text-2xl">DANUCUAN</span>
    </Link>
  )
}

const navItems = [
  { href: '/', label: 'Beranda' },
  { href: '/produk', label: 'Produk' },
  { href: '/favorit', label: 'Favorit' },
  { href: '/pesanan/saya', label: 'Pesanan Saya' },
  { href: '/pesanan/lacak', label: 'Lacak Pesanan' },
]

export function SiteHeader({ isLoggedIn = false }) {
  return (
    <header className="sticky top-0 z-40 border-b border-danu-orange-dark/30 bg-danu-orange text-white shadow-danu">
      <div className="mx-auto flex min-h-20 max-w-danu items-center justify-between gap-5 px-5 md:px-8">
        <Brand />

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              className="rounded-full px-4 py-2 font-medium text-sm transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-danu-yellow"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Tombol Desktop */}
        <div className="hidden items-center gap-2 lg:flex">
          <Button href="/penjual" tone="dark">
            Mulai Berjualan
          </Button>
          {isLoggedIn ? (
            <Button href="/profil" tone="secondary">
              Profil
            </Button>
          ) : (
            <Button href="/masuk" tone="secondary">
              Masuk
            </Button>
          )}
        </div>

        {/* Menu Mobile */}
        <details className="group relative lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border-2 border-white px-4 font-semibold text-sm">
            Menu
          </summary>

          <div className="absolute right-0 top-14 grid w-64 gap-1 rounded-3xl border-2 border-danu-orange bg-white p-3 text-danu-ink shadow-danu-lg">
            {navItems.map((item) => (
              <Link
                className="rounded-2xl px-4 py-3 font-medium hover:bg-danu-light-green"
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}

            <Button className="mt-2 w-full" href="/penjual" tone="dark">
              Mulai Berjualan
            </Button>
            {isLoggedIn ? (
              <Button className="mt-2 w-full" href="/profil">
                Profil
              </Button>
            ) : (
              <Button className="mt-2 w-full" href="/masuk">
                Masuk
              </Button>
            )}
          </div>
        </details>
      </div>

      <div className="checker-stripe h-3" />
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-danu-ink text-white">
      <div className="checker-stripe h-4" />

      <div className="mx-auto grid max-w-danu gap-10 px-5 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:px-8">
        <div>
          <Brand />
          <p className="mt-5 max-w-md text-sm leading-7 text-white/70">
            Danusan mahasiswa Universitas Mercu Buana dalam satu tempat. Jajan enak, dukung kegiatan
            teman.
          </p>
        </div>

        <div>
          <p className="font-bold text-lg">Jelajahi</p>
          <div className="mt-4 grid gap-3 text-sm text-white/70">
            <Link href="/produk">Semua Produk</Link>
            <Link href="/favorit">Produk Favorit</Link>
            <Link href="/pesanan/saya">Pesanan Saya</Link>
            <Link href="/pesanan/lacak">Lacak Pesanan Tamu</Link>
            <Link href="/penjual">Mulai Berjualan</Link>
          </div>
        </div>

        <div>
          <p className="font-bold text-lg">Butuh bantuan?</p>
          <p className="mt-4 text-sm leading-7 text-white/70">
            Hubungi penjual langsung melalui WhatsApp setelah membuat pesanan.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/50">
        © 2026 Danucuan · Dibuat untuk komunitas kampus
      </div>
    </footer>
  )
}
