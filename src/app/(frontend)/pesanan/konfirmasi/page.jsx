import { notFound } from 'next/navigation'
import { OrderForm } from '@/components/OrderForm'
import { SectionHeading } from '@/components/ui'
import { appAuth } from '@/lib/app-auth'
import { getProductById } from '@/lib/marketplace'

export default async function OrderConfirmationPage({ searchParams }) {
  const { product: productId } = await searchParams
  if (!productId) notFound()
  const [product, user] = await Promise.all([getProductById(productId), appAuth.currentUser()])
  if (!product || product.status === 'sold-out') notFound()

  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          align="left"
          description="Periksa produk, atur jumlah, lalu buat kode pesanan untuk dikonfirmasi kepada penjual."
          eyebrow="Langkah terakhir"
          title="Konfirmasi Pesanan"
        />
        <div className="mt-10 rounded-[2rem] border-3 border-danu-orange bg-danu-cream-deep p-5 shadow-danu-lg md:p-8">
          <OrderForm
            product={product}
            user={user ? { name: user.name, whatsapp: user.whatsapp } : null}
          />
        </div>
      </div>
    </div>
  )
}
