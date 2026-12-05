import Image from 'next/image'
import { buyerSteps, sellerSteps, Steps } from '@/components/HowItWorks'
import { ProductExplorer } from '@/components/ProductExplorer'
import { Button, SectionHeading } from '@/components/ui'
import { getProducts } from '@/lib/marketplace'
import { MascotBubble } from '@/components/MascotBubble'


export default async function HomePage() {
  const products = await getProducts()
  const bestSellers = [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 5)
  const featured = products.filter((product) => product.isFeatured).slice(0, 5)
  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)

  return (
    <>
      <section className="hero-curve relative overflow-hidden bg-danu-green">
        <div className="mx-auto grid min-h-[38rem] max-w-danu items-center gap-8 px-5 pb-24 pt-16 md:grid-cols-[1fr_.75fr] md:px-8 lg:pb-32">
          <div className="relative z-10">
            {/* <p className="mb-4 font-semibold text-sm uppercase tracking-danu text-danu-cream">
              Marketplace danusan kampus
            </p> */}
            <h1 className="max-w-3xl font-black text-4xl leading-[1.08] text-danu-ink sm:text-5xl lg:text-7xl">
              {/* Beli jajanan teman sendiri, sekalian dukung kegiatannya! */}
              Selamat Datang di DANUCUAN!
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-danu-ink/75 md:text-xl">
              Temukan makanan, minuman, dan camilan dari mahasiswa Universitas Mercu Buana.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/produk">Lihat Produk</Button>
              <Button href="#cara-kerja" tone="secondary">
                Cara Kerja
              </Button>
            </div>
          </div>
          <div className="relative mx-auto flex flex-col items-center">
            <MascotBubble>Jajan yuk!</MascotBubble>
            <Image
              alt="Maskot bintang Danucuan menyambut penjual"
              className="h-auto w-52 drop-shadow-2xl sm:w-64 md:w-80"
              height={263}
              priority
              src="/assets/maskot.svg"
              unoptimized
              width={217}
            />
          </div>
        </div>
      </section>

      <div className="checker-stripe h-5" />

      <section className="bg-danu-cream px-5 py-20 md:px-8 lg:py-28">
        <div className="mx-auto max-w-danu">
          <SectionHeading
            description="Panduan singkat untuk penjual dan pembeli, supaya pesanan berjalan lancar dari kedua sisi."
            title="Alur penjual dan pembeli"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Steps items={sellerSteps} title="Untuk Penjual" />
            <Steps items={buyerSteps} title="Untuk Pembeli" />
          </div>
        </div>
      </section>

      {/* <section className="px-5 py-20 md:px-8 lg:py-28" id="cara-kerja">
        <div className="mx-auto max-w-danu">
          <SectionHeading
            description="Tiga langkah sederhana untuk membeli maupun menjual danusan di lingkungan kampus."
            eyebrow="Tutorial sederhana"
            title="Jajan mudah, kegiatan kampus tetap tumbuh"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Steps items={buyerSteps} title="Untuk Pembeli" />
            <Steps items={sellerSteps} title="Untuk Penjual" />
          </div>
        </div>
      </section> */}

      {/* {featured.length > 0 && (
        <section className="px-5 pb-4 pt-4 md:px-8">
          <div className="mx-auto max-w-danu">
            <SectionHeading
              description="Pilihan tim Danucuan dari kedai-kedai mahasiswa."
              eyebrow="Produk unggulan"
              title="Wajib dicoba minggu ini"
            />
            <div className="mt-12">
              <ProductExplorer compact defaultSort="sold" products={featured} showFilters={false} />
            </div>
          </div>
        </section>
      )} */}
      <div className="checker-stripe h-5" />
      
      <section className="bg-danu-cream-deep px-5 py-20 md:px-8 lg:py-28">
      <div className="mx-auto max-w-danu">
        <SectionHeading
        description="Produk pilihan yang paling sering dipesan oleh mahasiswa."
        title="Top 5 produk terlaris"
        />
        <div className="mt-12">
        {bestSellers.length > 0 ? (
          <ProductExplorer
            compact
            products={bestSellers}
            showFilters={false}
          />
        ) : (
        <div className="rounded-3xl bg-white p-12 text-center text-danu-muted">
          Produk sedang disiapkan.
        </div>
      )}
      </div>
        <div className="mt-10 flex justify-center">
          <Button href="/produk" tone="secondary">
            Lihat Semua Produk
          </Button>
        </div>
      </div>
    </section>

      {/* {newest.length > 0 && (
        <section className="px-5 py-20 md:px-8 lg:py-28">
          <div className="mx-auto max-w-danu">
            <SectionHeading
              description="Baru saja masuk etalase. Cek sebelum kehabisan."
              eyebrow="Baru di Danucuan"
              title="Produk terbaru"
            />
            <div className="mt-12">
              <ProductExplorer compact defaultSort="newest" products={newest} showFilters={false} />
            </div>
            <div className="mt-12 text-center">
              <Button href="/produk" tone="secondary">
                Lihat Semua Produk
              </Button>
            </div>
          </div>
        </section>
      )} */}
    </>
  )
}
