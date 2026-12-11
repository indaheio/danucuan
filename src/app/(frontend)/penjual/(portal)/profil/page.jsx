import { redirect } from 'next/navigation'
import { SellerProfileForm } from '@/components/SellerProfileForm'
import { SectionHeading } from '@/components/ui'
import { sellerAuth } from '@/lib/seller-auth'

export const metadata = { title: 'Profil Toko · Danucuan' }

export default async function SellerProfilePage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')

  return (
    <div className="px-5 pt-2 pb-8 md:px-8 md:pt-3 md:pb-10">
      <div className="mx-auto max-w-2xl">
        <SectionHeading
          align="left"
          description="Data toko ini tampil di halaman produk dan membantu pembeli menghubungimu."
          title="Profil Toko"
        />
        <div className="mt-6 rounded-[2rem] border-2 border-danu-green bg-white p-6 shadow-danu md:p-8">
          <SellerProfileForm
            seller={{
              description: user.description ?? '',
              email: user.email,
              faculty: user.faculty ?? '',
              storeName: user.storeName ?? '',
              whatsapp: user.whatsapp ?? '',
            }}
          />
        </div>
      </div>
    </div>
  )
}