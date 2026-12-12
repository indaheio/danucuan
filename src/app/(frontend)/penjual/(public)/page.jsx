import Image from 'next/image'
import { buyerSteps, sellerSteps, Steps } from '@/components/HowItWorks'
import { Button, SectionHeading } from '@/components/ui'
import { getProducts } from '@/lib/marketplace'
import { categoryLabels, formatRupiah } from '@/lib/marketplace-shared'
import { MascotBubble } from '@/components/MascotBubble'

// const steps = [
//   {
//     number: '01',
//     title: 'Buat etalasemu',
//     copy: 'Daftar akun penjual dengan identitas organisasi dan kontak WhatsApp aktif.',
//   },
//   {
//     number: '02',
//     title: 'Unggah produk',
//     copy: 'Tambahkan foto, harga, stok, kondisi, dan jadwal pengambilan produk.',
//   },
//   {
//     number: '03',
//     title: 'Kelola pesanan',
//     copy: 'Validasi kode pesanan, siapkan pesanan, lalu perbarui progresnya.',
//   },
// ]

export default async function SellerHomePage() {
  const products = (await getProducts()).slice(0, 5)
  return (
    <>
      <section className="hero-curve relative overflow-hidden bg-danu-green">
        <div className="mx-auto grid min-h-[38rem] max-w-danu items-center gap-10 px-5 pb-24 pt-16 md:grid-cols-[1fr_.72fr] md:px-8 lg:pb-32">
          <div className="relative z-10">
            {/* <p className="font-semibold text-sm uppercase tracking-danu text-danu-cream">
              Portal Penjual Danucuan
            </p> */}
            <h1 className="mt-4 max-w-3xl font-black text-4xl leading-[1.06] sm:text-5xl lg:text-7xl">
              Danusan lebih rapi, pesanan lebih mudah dikelola.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-danu-ink/75 md:text-xl">
              Buka etalase kampusmu, pantau stok, dan tangani setiap pesanan dari satu dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/penjual/masuk">Mulai Berjualan</Button>
              {/* <Button href="#cara-kerja" tone="secondary">
                Lihat Cara Kerja
              </Button> */}
            </div>
          </div>
          <div className="relative mx-auto flex flex-col items-center">
            <MascotBubble>Jualan apa hari ini?</MascotBubble>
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
{/* 
      <section className="px-5 py-20 md:px-8 lg:py-28" id="cara-kerja">
        <div className="mx-auto max-w-danu">
          <SectionHeading
            description="Mulai dari membuat akun hingga menandai pesanan selesai—semuanya dalam alur yang sederhana."
            eyebrow="How it works"
            title="Tiga langkah menuju danusan yang tertata"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <article
                className="rounded-[2rem] border-2 border-danu-green bg-white p-7 shadow-danu"
                key={step.number}
              >
                <span className="grid size-14 place-items-center rounded-full bg-danu-orange font-black text-white">
                  {step.number}
                </span>
                <h2 className="mt-6 font-bold text-2xl">{step.title}</h2>
                <p className="mt-3 text-sm leading-7 text-danu-muted">{step.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section> */}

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

      <div className="checker-stripe h-5" />
      
      <section className="bg-danu-cream-deep px-5 py-20 md:px-8 lg:py-28">
        <div className="mx-auto max-w-danu">
          <SectionHeading
            description="Lihat produk yang paling diminati sebagai inspirasi etalase danusanmu."
            // eyebrow="Inspirasi jualan"
            title="Top 5 produk kampus"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {products.map((product) => (
              <article
                className="overflow-hidden rounded-3xl border-2 border-danu-orange bg-white shadow-danu"
                key={product.id}
              >
                <div className="relative aspect-square bg-danu-light-green">
                  <Image
                    alt={product.images[0].alt}
                    className="object-cover"
                    fill
                    sizes="(max-width: 640px) 50vw, 20vw"
                    src={product.images[0].url}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-danu-muted">{categoryLabels[product.category]}</p>
                  <h2 className="mt-2 font-bold leading-snug">{product.name}</h2>
                  <p className="mt-2 font-semibold text-sm text-danu-orange">
                    {formatRupiah(product.price)}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button href="/penjual/produk" tone="secondary">
              Lihat Produk Lainnya
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
