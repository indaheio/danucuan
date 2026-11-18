import { GuestOrderTracker } from '@/components/GuestOrderTracker'
import { SectionHeading } from '@/components/ui'

export default function TrackOrderPage() {
  return (
    <div className="px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          align="left"
          description="Masukkan kode pesanan dan nomor WhatsApp yang digunakan saat checkout. Data harus cocok untuk membuka detail."
          eyebrow="Tanpa akun"
          title="Lacak Pesanan"
        />
        <div className="mt-10">
          <GuestOrderTracker />
        </div>
      </div>
    </div>
  )
}
