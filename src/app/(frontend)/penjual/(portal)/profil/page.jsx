import { redirect } from 'next/navigation'
import { SellerProfileForm } from '@/components/SellerProfileForm'
import { SectionHeading } from '@/components/ui'
import { facultyLabels } from '@/lib/marketplace-shared'
import { sellerAuth } from '@/lib/seller-auth'
import { getSellerProfile } from '@/lib/seller-marketplace'

export const metadata = { title: 'Profil Toko · Danucuan' }

export default async function SellerProfilePage() {
  const user = await sellerAuth.currentUser()
  if (!user) redirect('/penjual/masuk')

  const profile = await getSellerProfile(user)

  return (
    <div className="px-5 pt-2 pb-8 md:px-8 md:pt-3 md:pb-10">
      <div className="mx-auto max-w-2xl">
        <SectionHeading
          align="left"
          description="Data ini tampil ke pembeli dan dipakai untuk konfirmasi pesanan via WhatsApp."
          title="Profil Toko"
        />
        <div className="mt-6 rounded-[2rem] border-2 border-danu-orange bg-white p-6 shadow-danu md:p-8">
          <SellerProfileForm
            seller={{
              description: profile?.description ?? user.description ?? '',
              email: user.email,
              facultyLabel: facultyLabels[user.faculty] ?? user.faculty ?? '-',
              storeName: profile?.name ?? user.storeName ?? '',
              whatsapp: profile?.whatsapp ?? user.whatsapp ?? '',
            }}
          />
        </div>
      </div>
    </div>
  )
}