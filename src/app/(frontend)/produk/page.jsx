import { ProductExplorer } from '@/components/ProductExplorer'
import { SectionHeading } from '@/components/ui'
import { getProducts } from '@/lib/marketplace'

export default async function ProductsPage() {
  const products = await getProducts()
  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Cari jajanan berdasarkan kategori, fakultas, dan status ketersediaan. Klik detail tanpa meninggalkan katalog."
          eyebrow="Etalase Danucuan"
          title="Temukan produk favoritmu"
        />
        <div className="mt-10">
          <ProductExplorer products={products} />
        </div>
      </div>
    </div>
  )
}
