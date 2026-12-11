import Link from 'next/link'
import { NavLink } from '@/components/NavLink'
import { Brand } from '@/components/SiteChrome'
import { Button } from '@/components/ui'

const publicLinks = [
  { href: '/penjual', label: 'Beranda Penjual', exact: true },
  { href: '/penjual/produk', label: 'Katalog' },
  { href: '/produk', label: 'Mode Pembeli' },
]

const portalLinks = [
  { href: '/penjual/dashboard', label: 'Dashboard' },
  { href: '/penjual/produk-saya', label: 'Produk Saya', also: ['/penjual/produk'] },
  { href: '/penjual/pesanan', label: 'Pesanan Masuk' },
  { href: '/penjual/ulasan', label: 'Ulasan' },
    { href: '/penjual/profil', label: 'Profil Toko' },
]

export function SellerHeader({ portal = false }) {
  const links = portal ? portalLinks : publicLinks
  return (
    <header className="sticky top-0 z-40 border-b border-danu-orange-dark/30 bg-danu-orange text-white shadow-danu">
      <div className="mx-auto flex min-h-20 max-w-danu items-center justify-between gap-5 px-5 md:px-8">
        <Brand href="/penjual" />
        <nav aria-label="Navigasi penjual" className="hidden items-center gap-1 lg:flex">
          {links.map((item) => (
            <NavLink also={item.also} exact={item.exact} href={item.href} key={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        {!portal && (
          <div className="hidden lg:flex">
            <Button href="/penjual/masuk" tone="secondary">
              Mulai Berjualan
            </Button>
          </div>
        )}
        <details className="group relative lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border-2 border-white px-4 font-semibold text-sm">
            Menu
          </summary>
          <div className="absolute right-0 top-14 grid w-64 gap-1 rounded-3xl border-2 border-danu-orange bg-white p-3 text-danu-ink shadow-danu-lg">
            {links.map((item) => (
              <NavLink
                also={item.also}
                exact={item.exact}
                href={item.href}
                key={item.href}
                variant="mobile"
              >
                {item.label}
              </NavLink>
            ))}
            {!portal && (
              <Button className="mt-2 w-full" href="/penjual/masuk">
                Mulai Berjualan
              </Button>
            )}
          </div>
        </details>
      </div>
      <div className="checker-stripe h-3" />
    </header>
  )
}

export function SellerFooter() {
  return (
    <footer className="mt-auto bg-danu-ink text-white">
      <div className="checker-stripe h-4" />
      <div className="mx-auto grid max-w-danu gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          <Brand href="/penjual" />
          <p className="mt-5 max-w-md text-sm leading-7 text-white/70">
            Ruang jualan mahasiswa Mercu Buana untuk mengelola produk, memvalidasi pesanan, dan
            menumbuhkan kegiatan kampus.
          </p>
        </div>
        <div>
          <p className="font-bold text-lg">Portal Penjual</p>
          <div className="mt-4 grid gap-3 text-sm text-white/70">
            <Link href="/penjual/dashboard">Dashboard</Link>
            <Link href="/penjual/produk-saya">Produk Saya</Link>
            <Link href="/penjual/pesanan">Pesanan Masuk</Link>
            <Link href="/penjual/profil">Profil Toko</Link>
          </div>
        </div>
        <div>
          <p className="font-bold text-lg">Lihat marketplace</p>
          <p className="mt-4 text-sm leading-7 text-white/70">
            Pantau produk yang sedang tersedia dan temukan inspirasi dari penjual kampus lainnya.
          </p>
          <Link className="mt-3 inline-block font-semibold text-danu-yellow" href="/produk">
            Buka mode pembeli
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-white/50">
        © 2026 Danucuan · Portal penjual mahasiswa
      </div>
    </footer>
  )
}