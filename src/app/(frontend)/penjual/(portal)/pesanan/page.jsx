import { redirect } from 'next/navigation'
import { SellerOrdersManager } from '@/components/SellerOrders'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerOrders } from '@/lib/seller-marketplace'

export default async function SellerOrdersPage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  const orders = await getSellerOrders(user)
  return (
    <div className="px-5 pt-2 pb-8 md:px-8 md:pt-3 md:pb-10">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Pantau seluruh pesanan terbaru dari pembeli, mulai dari pesanan yang masuk hingga proses penyelesaiannya."
          // eyebrow="Operasional"
          title="Pesanan Masuk"
        />
        <div className="mt-10">
          <SellerOrdersManager orders={orders} />
        </div>
      </div>
    </div>
  )
}
