import { redirect } from 'next/navigation'
import { SellerProductForm } from '@/components/SellerProductForm'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'

export default async function AddSellerProductPage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  return (
    <div className="px-5 py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          align="left"
          description="Lengkapi informasi yang dibutuhkan buyer untuk memahami dan memesan produkmu."
          eyebrow="Produk baru"
          title="Tambahkan Produk"
        />
        <div className="mt-10">
          <SellerProductForm faculty={user.faculty} />
        </div>
      </div>
    </div>
  )
}
