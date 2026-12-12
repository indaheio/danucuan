import { redirect } from 'next/navigation'
import { SellerProductForm } from '@/components/SellerProductForm'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'

export default async function AddSellerProductPage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  return (
    <div className="px-5 pt-2 pb-2 md:px-2 md:pt-3 md:pb-10">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Lengkapi informasi yang dibutuhkan pembeli untuk memahami dan memesan produkmu."
          // eyebrow="Produk baru"
          title="Tambahkan Produk"
        />
        <div className="mt-10">
          <SellerProductForm faculty={user.faculty} />
        </div>
      </div>
    </div>
  )
}
