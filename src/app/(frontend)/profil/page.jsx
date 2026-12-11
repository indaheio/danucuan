import { redirect } from 'next/navigation'
import { AccountActions } from '@/components/AccountActions'
import { ProfileForm } from '@/components/ProfileForm'
import { SectionHeading } from '@/components/ui'
import { appAuth } from '@/lib/app-auth'

export const metadata = { title: 'Profil · Danucuan' }

export default async function ProfilePage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/masuk?next=/profil')

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <div className="mx-auto max-w-2xl">
        <SectionHeading
          align="left"
          description="Data ini membantu penjual mengenali pesananmu."
          eyebrow="Akun"
          title="Profil Saya"
        />
        <div className="mt-4">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
              user.campusVerified ? 'bg-danu-light-green' : 'bg-danu-cream'
            }`}
          >
            {user.campusVerified ? 'Terverifikasi mahasiswa' : 'Belum terverifikasi'}
          </span>
        </div>
        <div className="mt-6 rounded-[2rem] border-2 border-danu-green bg-white p-6 shadow-danu md:p-8">
          <ProfileForm
            user={{
              email: user.email,
              name: user.name ?? '',
              // nim: user.nim ?? '',
              prodi: user.prodi ?? '',
              whatsapp: user.whatsapp ?? '',
            }}
          />
        </div>
        <div className="mt-6">
          <AccountActions />
        </div>
      </div>
    </div>
  )
}