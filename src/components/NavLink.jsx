'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const isActivePath = (pathname, href, also = [], exact = false) =>
  [href, ...also].some((base) =>
    exact || base === '/' ? pathname === base : pathname === base || pathname.startsWith(`${base}/`),
  )

/** Link navigasi dengan penanda halaman aktif. `variant`: 'desktop' (header oranye) atau 'mobile' (menu putih). */
export function NavLink({ also, children, exact = false, href, variant = 'desktop' }) {
  const pathname = usePathname()
  const active = isActivePath(pathname, href, also, exact)

  const className =
    variant === 'desktop'
      ? `rounded-full px-4 py-2 text-sm transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-danu-yellow ${
          active ? 'bg-white/20 font-bold underline decoration-danu-yellow decoration-2 underline-offset-8' : 'font-medium'
        }`
      : `rounded-2xl px-4 py-3 hover:bg-danu-light-green ${
          active ? 'bg-danu-light-green font-bold' : 'font-medium'
        }`

  return (
    <Link aria-current={active ? 'page' : undefined} className={className} href={href}>
      {children}
    </Link>
  )
}