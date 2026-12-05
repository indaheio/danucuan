import Image from 'next/image'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/AuthForm'
import { appAuth } from '@/lib/app-auth'

export default async function LoginPage({ searchParams }) {
  const params = await searchParams
  const requested = typeof params.next === 'string' ? params.next : '/'
  // Hanya path internal; tolak '//', '/\\' (diperlakukan browser seperti '//') dan karakter kontrol.
  const nextPath = /^\/(?![/\\])[^\r\n\t]*$/.test(requested) ? requested : '/'
  const user = await appAuth.currentUser()
  if (user) redirect(nextPath)

  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-2">
        <div>
          <Image
            alt="Maskot bintang Danucuan"
            className="mx-auto h-auto w-40 lg:mx-0"
            height={263}
            src="/assets/maskot.svg"
            unoptimized
            width={217}
          />
          {/* <p className="mt-7 font-semibold text-xs uppercase tracking-danu text-danu-orange">
            Akun pembeli
          </p> */}
          <h1 className="mt-3 font-black text-4xl leading-tight md:text-5xl">
            Simpan favorit dan pantau pesananmu.
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-danu-muted">
            Masuk atau daftar dengan email untuk mengakses Favorit Saya dan riwayat Pesanan Saya.
          </p>
        </div>
        <AuthForm nextPath={nextPath} />
      </div>
    </div>
  )
}
