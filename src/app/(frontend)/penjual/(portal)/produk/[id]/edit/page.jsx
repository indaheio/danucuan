import { notFound, redirect } from 'next/navigation'
import { SellerProductForm } from '@/components/SellerProductForm'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerProduct } from '@/lib/seller-marketplace'

export default async function EditSellerProductPage({ params }) {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  const { id } = await params
  const product = await getSellerProduct(user, id)
  if (!product) notFound()

  return (
    <div className="px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          align="left"
          description="Perbarui informasi produk tanpa mengubah kepemilikan etalasenya."
          eyebrow="Edit produk"
          title={product.name}
        />
        <div className="mt-10">
          <SellerProductForm faculty={product.faculty} product={product} />
        </div>
      </div>
    </div>
  )
}
