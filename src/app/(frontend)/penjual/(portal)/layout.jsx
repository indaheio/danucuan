import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SellerFooter, SellerHeader } from '@/components/SellerChrome'
import { SellerPortalAccount } from '@/components/SellerPortalAccount'
import { sellerAuth } from '@/lib/seller-auth'

export default async function SellerPortalLayout({ children }) {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')

  return (
    <div className="seller-shell flex min-h-screen w-full flex-col">
      <SellerHeader portal />
      <SellerPortalAccount name={user.storeName} />
      {!user.whatsapp && (
        <div className="bg-danu-yellow px-5 py-3 md:px-8">
          <p className="mx-auto max-w-danu text-sm text-danu-ink">
            Nomor WhatsApp tokomu belum diisi, jadi pembeli belum bisa membuat pesanan.{' '}
            <Link className="font-bold underline" href="/penjual/profil">
              Lengkapi profil toko
            </Link>
          </p>
        </div>
      )}
      <main className="flex-1">{children}</main>
      <SellerFooter />
    </div>
  )
}