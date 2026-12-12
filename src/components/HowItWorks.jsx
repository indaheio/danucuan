export const buyerSteps = [
  'Cari produk berdasarkan nama, kategori, fakultas, atau status.',
  'Pilih produk, tentukan jumlah, lalu buat kode pesanan.',
  'Kirim kode ke penjual melalui WhatsApp dan ambil sesuai jadwal.',
]

export const sellerSteps = [
  'Daftarkan produk lengkap dengan harga, stok, dan jadwal ambil.',
  'Terima kode pesanan dari pembeli melalui WhatsApp.',
  'Validasi pesanan dan siapkan produk sesuai waktu pengambilan.',
]

export function Steps({ items, title }) {
  return (
    <div className="rounded-[2rem] border-2 border-danu-green bg-white p-6 shadow-danu md:p-8">
      <div className="inline-flex rounded-full bg-danu-green px-5 py-2 font-bold text-white">
        {title}
      </div>
      <ol className="mt-6 grid gap-4">
        {items.map((item, index) => (
          <li className="flex gap-4 rounded-2xl bg-danu-cream p-4 text-sm leading-6" key={item}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danu-green font-bold text-white">
              {index + 1}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
