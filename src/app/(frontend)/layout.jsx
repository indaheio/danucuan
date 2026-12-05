import { Poppins } from 'next/font/google'
import { SiteFooter, SiteHeader } from '@/components/SiteChrome'
import { appAuth } from '@/lib/app-auth'
import './styles.css'

const poppins = Poppins({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-poppins',
  weight: ['400', '500', '600', '700', '900'],
})

const title = 'Danucuan'
const description = 'Marketplace danusan mahasiswa Universitas Mercu Buana'

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title,
  description,
  icons: { icon: '/assets/logo.svg' },
  openGraph: { title, description },
}

export default async function RootLayout({ children }) {
  const user = await appAuth.currentUser()
  return (
    <html lang="id" className={poppins.variable}>
      <body className="min-h-screen bg-danu-cream text-danu-ink antialiased">
        <div className="app-shell flex min-h-screen flex-col" id="root">
          <SiteHeader isLoggedIn={Boolean(user)} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}