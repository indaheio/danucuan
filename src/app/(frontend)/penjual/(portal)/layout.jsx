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
      <main className="flex-1">{children}</main>
      <SellerFooter />
    </div>
  )
}
