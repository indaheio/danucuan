import { SellerCatalog } from '@/components/SellerCatalog'
import { SectionHeading } from '@/components/ui'
import { getProducts } from '@/lib/marketplace'

export default async function SellerCatalogPage() {
  const products = await getProducts()
  return (
    <div className="px-5 pt-8 pb-8 md:px-8 md:pt-3 md:pb-12">
      <div className="mx-auto max-w-danu">
        <SectionHeading
          align="left"
          description="Temukan berbagai produk danusan mahasiswa."
          // eyebrow="Katalog penjual"
          title="Katalog Produk"
        />
        <div className="mt-10">
          <SellerCatalog products={products} />
        </div>
      </div>
    </div>
  )
}
