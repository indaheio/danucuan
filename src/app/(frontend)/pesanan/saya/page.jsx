import { redirect } from 'next/navigation'
import { AccountActions } from '@/components/AccountActions'
import { OrdersClient } from '@/components/OrdersClient'
import { SectionHeading } from '@/components/ui'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export default async function MyOrdersPage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/masuk?next=/pesanan/saya')
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'orders',
    depth: 1,
    limit: 100,
    overrideAccess: false,
    sort: '-createdAt',
    user,
  })
  const orders = result.docs.map((order) => ({
    code: order.orderCode,
    createdAt: order.createdAt,
    id: order.id,
    productName: order.productName,
    processingStatus: order.processingStatus,
    quantity: order.quantity,
    status: order.status,
    total: order.total,
  }))

  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            align="left"
            description={`Pantau perkembangan pesananmu dan lihat status terbaru hingga pesanan selesai diproses.`}
            // eyebrow="Akun pembeli"
            title="Pesanan Saya"
          />
          <AccountActions />
        </div>
        <div className="mt-10">
          <OrdersClient orders={orders} />
        </div>
      </div>
    </div>
  )
}
