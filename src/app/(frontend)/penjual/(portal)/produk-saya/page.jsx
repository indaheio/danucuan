import { redirect } from 'next/navigation'
import { SellerProductsManager } from '@/components/SellerProductsManager'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerProducts } from '@/lib/seller-marketplace'

export default async function SellerProductsPage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  const products = await getSellerProducts(user)
  return (
    <div className="px-5 pt-2 pb-8 md:px-8 md:pt-3 md:pb-10">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Cari, filter, edit, atau hapus produk yang dimiliki akun penjualmu."
          // eyebrow="Etalase milikmu"
          title="Produk Saya"
        />
        <div className="mt-10">
          <SellerProductsManager products={products} />
        </div>
      </div>
    </div>
  )
}
