import { notFound, redirect } from 'next/navigation'
import { OrderForm } from '@/components/OrderForm'
import { appAuth } from '@/lib/app-auth'
import { getProductById } from '@/lib/marketplace'
import { isValidWhatsApp } from '@/lib/whatsapp'

export default async function OrderConfirmationPage({ searchParams }) {
  const { product: productId } = await searchParams
  if (!productId) notFound()
  const [product, user] = await Promise.all([getProductById(productId), appAuth.currentUser()])
  if (!product || product.status === 'sold-out') notFound()
  if (!user) {
    redirect(`/masuk?next=${encodeURIComponent(`/pesanan/konfirmasi?product=${productId}`)}`)
  }

  return (
    <div className="px-5 py-10 md:px-8 md:py-14">
      <div className="mx-auto max-w-2xl">
        {/* <OrderForm product={product} user={{ name: user.name, whatsapp: user.whatsapp }} /> */}
        <OrderForm product={product} user={{ name: user.name, whatsapp: isValidWhatsApp(user.whatsapp) ? user.whatsapp : '' }} />
      </div>
    </div>
  )
}