import { redirect } from 'next/navigation'
import { ProductExplorer } from '@/components/ProductExplorer'
import { SectionHeading } from '@/components/ui'
import { appAuth } from '@/lib/app-auth'
import { getFavoriteProducts } from '@/lib/marketplace'

export default async function FavoritesPage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/masuk?next=/favorit')
  const products = await getFavoriteProducts(user)
  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description={`Produk yang disimpan oleh ${user.name}. Hapus favorit atau buka detail untuk memesan.`}
          eyebrow="Koleksi tersimpan"
          title="Favorit Saya"
        />
        <div className="mt-10">
          <ProductExplorer
            initialFavoriteIds={products.map((product) => product.id)}
            products={products}
          />
        </div>
      </div>
    </div>
  )
}
