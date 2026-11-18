# Danucuan

Marketplace danusan mahasiswa Universitas Mercu Buana. Pembeli bisa mencari produk, menyimpan
favorit, membuat pesanan, dan mengonfirmasinya ke penjual lewat WhatsApp. Penjual punya portal
sendiri untuk mengelola produk dan pesanan.

## Teknologi

- [Next.js](https://nextjs.org) (App Router) + React, ditulis dengan JavaScript (tanpa TypeScript)
- [Payload CMS](https://payloadcms.com) sebagai backend, database, dan panel admin
- Postgres lewat `@payloadcms/db-postgres` (disarankan [Neon](https://neon.tech))
- Foto produk di Vercel Blob lewat `@payloadcms/storage-vercel-blob` (lokal: folder `media/`)
- Tailwind CSS v4, font Poppins (`next/font`)

## Menjalankan secara lokal

Butuh Node.js >= 24.22.1 dan pnpm.

```bash
pnpm install
cp .env.example .env     # lalu isi DATABASE_URI dan PAYLOAD_SECRET
pnpm dev
```

Buka <http://localhost:3000>. Portal penjual ada di <http://localhost:3000/penjual> (tombol
"Mulai Berjualan" di header). Panel admin ada di <http://localhost:3000/admin>; akun admin
pertama dibuat langsung dari layar pendaftaran di sana.

## Script

| Perintah                  | Fungsi                            |
| ------------------------- | --------------------------------- |
| `pnpm dev`                | Jalankan server pengembangan      |
| `pnpm build`              | Build untuk produksi              |
| `pnpm start`              | Jalankan hasil build              |
| `pnpm generate:importmap` | Buat ulang import map panel admin |
| `pnpm format`             | Rapikan kode dengan oxfmt         |

## Struktur folder

```text
src/
├── access/          aturan hak akses (admin, pembeli, penjual)
├── app/
│   ├── (frontend)/  situs pembeli & portal penjual (/penjual)
│   └── (payload)/   panel admin & API Payload
├── collections/     skema data: Users, SellerAccounts, Products, Orders, Reviews, ...
├── components/      komponen UI
├── lib/             helper (auth, query produk, format, WhatsApp)
└── payload.config.js
public/assets/       logo dan maskot
```

## Fitur

- **Rating & ulasan**: hanya pembeli dengan pesanan valid + selesai yang bisa mengulas (1 ulasan per
  produk). Rata-rata rating tersimpan otomatis di produk.
- **Open/close PO + batas waktu**: pesanan baru ditolak server setelah PO ditutup atau lewat batas.
- **Produk unggulan & terbaru** di beranda (`isFeatured` diatur admin).
- **Cari & filter**: rentang harga, urutan (terlaris/terbaru/harga/rating), pencarian deskripsi.
- **Laporan penjual**: grafik produk terlaris & paling sering diklik, plus konversi klik → terjual.
- **Hitungan klik** detail produk (maksimal 1x per produk per jam per perangkat).
- **Verifikasi mahasiswa**: akun otomatis `campusVerified` jika email kampus atau NIM valid.

## Deploy ke Vercel (gratis)

1. **Database.** Buat project di [Neon](https://neon.tech), salin connection string-nya
   (`postgresql://...?sslmode=require`) ke `DATABASE_URI` di file `.env` lokal.
2. **Buat tabel.** Dari komputer sendiri jalankan `pnpm dev` sekali, buka <http://localhost:3000>,
   lalu hentikan. Tabel otomatis dibuat di Neon. Langkah ini wajib sebelum deploy, karena
   `pnpm build` membaca database.
3. **Upload kode ke GitHub** (jangan ikutkan file `.env`).
4. **Import repo di [Vercel](https://vercel.com).** Pada tab *Storage*, buat **Blob store** dan
   hubungkan ke project; Vercel otomatis mengisi `BLOB_READ_WRITE_TOKEN`.
5. **Isi Environment Variables** di Vercel:

   | Nama | Isi |
   | ---- | --- |
   | `DATABASE_URI` | connection string Neon |
   | `PAYLOAD_SECRET` | string acak panjang (`openssl rand -hex 32`) |
   | `NEXT_PUBLIC_SITE_URL` | URL situsmu, mis. `https://danucuan.vercel.app` |
   | `BLOB_READ_WRITE_TOKEN` | otomatis dari Blob store |

6. **Deploy.** Setelah online, buka `/admin` untuk membuat akun admin pertama.

Batas upload foto: 4 MB per foto dan sekitar 4,5 MB per permintaan (batas Vercel).
