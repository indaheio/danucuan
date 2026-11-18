import { SellerFooter, SellerHeader } from '@/components/SellerChrome'

export default function SellerPublicLayout({ children }) {
  return (
    <div className="seller-shell flex min-h-screen w-full flex-col">
      <SellerHeader />
      <main className="flex-1">{children}</main>
      <SellerFooter />
    </div>
  )
}
