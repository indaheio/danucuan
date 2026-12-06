import Image from 'next/image'
import { redirect } from 'next/navigation'
import { SellerAuthForm } from '@/components/SellerAuthForm'
import { sellerAuth } from '@/lib/seller-auth'

export default async function SellerLoginPage() {
  const user = await sellerAuth.currentUser()
  if (user) redirect('/penjual/dashboard')

  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <Image
            alt="Maskot bintang Danucuan"
            className="h-auto w-40"
            height={263}
            src="/assets/maskot.svg"
            unoptimized
            width={217}
          />
          <p className="mt-7 font-semibold text-xs uppercase tracking-danu text-danu-orange">
            Akun penjual
          </p>
          <h1 className="mt-3 font-black text-4xl leading-tight md:text-5xl">
            Etalase, stok, dan pesanan dalam satu tempat.
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-danu-muted">
            Masuk atau daftar dengan email Universitas Mercu Buana. Profil organisasi yang sudah ada
            tetap aman dan tidak akan diambil alih.
          </p>
        </div>
        <SellerAuthForm />
      </div>
    </div>
  )
}