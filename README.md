<p align="center">
  <img src="./public/assets/logo.svg" alt="Logo Danucuan" width="160" height="160" />
</p>

<h1 align="center">Danucuan</h1>

<p align="center">
  Marketplace danusan mahasiswa Universitas Mercu Buana.<br />
  Cari jajanan, pesan, lalu konfirmasi langsung ke penjual lewat WhatsApp.
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="Payload CMS" src="https://img.shields.io/badge/Payload_CMS-4.0_beta-000000?logo=payloadcms&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Postgres" src="https://img.shields.io/badge/Postgres-Neon-4169E1?logo=postgresql&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white" />
</p>

---

## Tentang

**Danucuan** (danusan + cuan) mempertemukan mahasiswa yang berjualan makanan, minuman, camilan, dan dessert dengan sesama mahasiswa yang ingin membeli. Tidak ada pembayaran di dalam aplikasi. Pembeli membuat pesanan, lalu pesanan dikonfirmasi dan diselesaikan langsung bersama penjual lewat WhatsApp.

Ada tiga peran dalam sistem:

| Peran       | Akses                | Yang bisa dilakukan                                                                 |
| ----------- | -------------------- | ----------------------------------------------------------------------------------- |
| **Pembeli** | `/`                  | Mencari produk, menyimpan favorit, memesan, melacak pesanan, dan memberi ulasan     |
| **Penjual** | `/penjual`           | Mengelola produk, membuka/menutup pre-order, memproses pesanan, membaca ulasan      |
| **Admin**   | `/admin`, `/laporan` | Mengelola seluruh data lewat panel Payload dan mengunduh laporan penjualan (CSV)    |

## Fitur

**Untuk pembeli**

- Pencarian produk dengan filter kategori, fakultas, dan harga, serta pengurutan (terlaris, terbaru, harga, rating)
- Favorit, riwayat pesanan, dan profil (nama, WhatsApp, NIM, prodi)
- Pesan lewat akun atau sebagai tamu, lalu lacak pesanan tamu di `/pesanan/lacak`
- Tombol konfirmasi ke penjual lewat WhatsApp dengan pesan yang sudah terisi otomatis
- Ulasan dan rating, hanya untuk pembeli yang pesanannya sudah selesai

**Untuk penjual**

- Portal terpisah dengan akun penjual sendiri (dashboard, produk saya, pesanan, ulasan)
- Tambah dan edit produk dengan foto, stok, status (Tersedia, Pre-Order, Habis), dan kondisi (Dibuat Segar, Siap Saji, Kemasan)
- Pre-order dengan tombol buka/tutup dan batas waktu (deadline)
- Dua status pesanan: **validasi** (Menunggu Konfirmasi, Valid, Tidak Valid) dan **proses** (Menunggu Diproses, Diproses, Selesai, Dibatalkan)
- Statistik produk: terlaris, paling sering diklik, dan konversi klik ke penjualan

**Di balik layar**

- Verifikasi mahasiswa otomatis lewat email kampus (`@mercubuana.ac.id` atau `@student.mercubuana.ac.id`) atau NIM yang valid
- Stok dikurangi secara atomik saat pesanan dibuat, sehingga tidak bisa terjual melebihi stok. Stok dikembalikan jika pesanan batal
- Pembatasan laju (rate limit) untuk login, registrasi, pemesanan, dan pelacakan pesanan. Datanya disimpan di database
- Laporan penjualan admin yang hanya menghitung pesanan berstatus valid dan selesai, bisa difilter per penjual dan rentang tanggal, lalu diunduh sebagai CSV

## Teknologi

- [Next.js](https://nextjs.org) 16 (App Router) dan React 19, ditulis dengan JavaScript biasa (tanpa TypeScript)
- [Payload CMS](https://payloadcms.com) `4.0.0-beta.8` untuk backend, lapisan database, autentikasi, dan panel admin
- Postgres lewat `@payloadcms/db-postgres` (disarankan Neon), dengan ID bertipe UUID
- Vercel Blob (`@payloadcms/storage-vercel-blob`) untuk foto produk
- Tailwind CSS v4
- sharp untuk pemrosesan gambar
- oxfmt untuk format kode

## Memulai

### Prasyarat

- Node.js `>= 24.22.1`
- pnpm `9`, `10`, atau `11`
- Database Postgres (misalnya dari [Neon](https://neon.tech))

### Instalasi

```bash
git clone https://github.com/indaheio/danucuan.git
cd danucuan
pnpm install
```

### Variabel lingkungan

Buat file `.env` di root proyek:

```env
DATABASE_URI=postgresql://user:password@host/dbname?sslmode=require
PAYLOAD_SECRET=isi-dengan-string-acak-yang-panjang
NEXT_PUBLIC_SITE_URL=http://localhost:3000
BLOB_READ_WRITE_TOKEN=
```

| Variabel                | Fungsi                                                          | Wajib      |
| ----------------------- | --------------------------------------------------------------- | ---------- |
| `DATABASE_URI`          | Connection string Postgres                                      | Ya         |
| `PAYLOAD_SECRET`        | String acak yang panjang, misalnya dari `openssl rand -hex 32`  | Ya         |
| `NEXT_PUBLIC_SITE_URL`  | URL publik situs, misalnya `https://danucuan.vercel.app`        | Produksi   |
| `BLOB_READ_WRITE_TOKEN` | Token Vercel Blob untuk unggah foto                             | Produksi   |

> Jangan pernah meng-commit file `.env`. File ini sudah masuk `.gitignore`.
>
> Tanpa `BLOB_READ_WRITE_TOKEN`, foto disimpan di folder `media/` lokal. Cara ini hanya cocok untuk pengembangan.

### Menjalankan

```bash
pnpm dev
```

| Halaman       | URL                              |
| ------------- | -------------------------------- |
| Situs pembeli | http://localhost:3000            |
| Portal penjual | http://localhost:3000/penjual    |
| Panel admin   | http://localhost:3000/admin      |
| Laporan admin | http://localhost:3000/laporan    |

Saat pertama kali membuka `/admin`, kamu akan diminta membuat akun admin pertama.

## Database

Proyek ini tidak memakai file migrasi. Payload mendorong (push) skema ke Postgres secara otomatis saat mode pengembangan. Jadi, jalankan `pnpm dev` sekali terhadap database yang akan dipakai sebelum build produksi pertama. Jika tidak, `pnpm build` akan gagal dengan galat `relation "products" does not exist`.

## Deploy ke Vercel

1. Buat database Postgres (Neon lewat Vercel Storage bisa dipakai). Vercel menyediakannya sebagai `DATABASE_URL`, jadi salin nilainya ke variabel baru bernama `DATABASE_URI`.
2. Jalankan `pnpm dev` di lokal sekali dengan `DATABASE_URI` tersebut, lalu buka `/admin` agar tabel terbentuk.
3. Push kode ke GitHub (tanpa `.env`) dan impor repositori di Vercel.
4. Buat Blob store di menu Storage dan sambungkan ke proyek. `BLOB_READ_WRITE_TOKEN` akan ditambahkan otomatis.
5. Isi `DATABASE_URI`, `PAYLOAD_SECRET`, dan `NEXT_PUBLIC_SITE_URL` di Environment Variables, lalu deploy.

Unggah foto dibatasi 4 MB per file dan sekitar 4,5 MB per request (batas Vercel).

## Perintah

| Perintah                | Fungsi                                  |
| ----------------------- | --------------------------------------- |
| `pnpm dev`              | Menjalankan server pengembangan         |
| `pnpm build`            | Build produksi                          |
| `pnpm start`            | Menjalankan hasil build produksi        |
| `pnpm generate:importmap` | Membuat ulang import map panel admin  |
| `pnpm payload`          | Payload CLI                             |
| `pnpm format`           | Merapikan kode dengan oxfmt             |

## Struktur proyek

```text
src/
├── access/            aturan akses (admin, pembeli, penjual)
├── app/
│   ├── (frontend)/    situs pembeli dan portal penjual
│   │   ├── produk/        katalog dan pencarian
│   │   ├── pesanan/       pesanan saya, detail, konfirmasi, lacak tamu
│   │   ├── favorit/       produk favorit
│   │   ├── penjual/       portal penjual (publik dan dashboard)
│   │   └── laporan/       laporan penjualan admin + ekspor CSV
│   └── (payload)/     panel admin dan API Payload (REST dan GraphQL)
├── collections/       skema data: Users, SellerAccounts, Sellers, Products,
│                      Orders, Reviews, Favorites, Media, Tags, Folders,
│                      RateLimits, Admins
├── components/        komponen UI
├── lib/               helper (autentikasi, stok, rate limit, WhatsApp,
│                      status pesanan, laporan, email kampus)
└── payload.config.js  konfigurasi Payload
public/assets/         logo dan maskot
```

## Alur pesanan singkat

1. Pembeli memilih produk dan mengisi jumlah, nama, serta nomor WhatsApp. Stok langsung dikurangi.
2. Pembeli membuka WhatsApp penjual lewat tombol konfirmasi dengan pesan yang sudah terisi.
3. Penjual memvalidasi pesanan (**Valid** atau **Tidak Valid**), lalu memprosesnya sampai **Selesai** atau **Dibatalkan**. Jika dibatalkan, stok dikembalikan.
4. Setelah selesai, penjualan tercatat di statistik produk dan pembeli bisa memberi ulasan.