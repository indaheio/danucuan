import { SellerCatalog } from '@/components/SellerCatalog'
import { SectionHeading } from '@/components/ui'
import { getProducts } from '@/lib/marketplace'

export default async function SellerCatalogPage() {
  const products = await getProducts()
  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Pelajari produk yang tersedia berdasarkan kategori, fakultas, dan status tanpa meninggalkan katalog."
          eyebrow="Katalog penjual"
          title="Lihat apa yang sedang laris di kampus"
        />
        <div className="mt-10">
          <SellerCatalog products={products} />
        </div>
      </div>
    </div>
  )
}
