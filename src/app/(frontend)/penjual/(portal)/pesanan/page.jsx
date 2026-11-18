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
    <div className="px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Pesanan buyer terdaftar maupun tamu muncul di sini selama produknya milik etalasemu."
          eyebrow="Operasional"
          title="Pesanan Masuk"
        />
        <div className="mt-10">
          <SellerOrdersManager orders={orders} />
        </div>
      </div>
    </div>
  )
}
