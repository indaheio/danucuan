import { redirect } from 'next/navigation'
import { SellerReviews } from '@/components/SellerReviews'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerReviews } from '@/lib/seller-marketplace'

export default async function SellerReviewsPage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')
  const reviews = await getSellerReviews(user)

  return (
    <div className="px-5 pt-2 pb-8 md:px-8 md:pt-3 md:pb-10">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Baca ulasan pembeli dan balas langsung. Balasanmu tampil di halaman produk."
          // eyebrow="Interaksi"
          title="Ulasan Pembeli"
        />
        <div className="mt-6">
          <SellerReviews reviews={reviews} />
        </div>
      </div>
    </div>
  )
}