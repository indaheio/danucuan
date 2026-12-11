export const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    currency: 'IDR',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(value)

export const categoryLabels = {
  camilan: 'Camilan',
  dessert: 'Dessert',
  makanan: 'Makanan',
  minuman: 'Minuman',
  lainnya: 'Lainnya',
}

export const facultyLabels = {
  'desain-seni-kreatif': 'Desain & Seni Kreatif',
  'ekonomi-bisnis': 'Ekonomi & Bisnis',
  'ilmu-komputer': 'Ilmu Komputer',
  'ilmu-komunikasi': 'Ilmu Komunikasi',
  teknik: 'Teknik',
}

/** Status PO sebuah produk: 'none' jika bukan produk Pre-Order. */
export function getPreorderState(product, now = Date.now()) {
  if (product.status !== 'preorder') return 'none'
  if (!product.preorderOpen) return 'closed'
  if (product.preorderDeadline && new Date(product.preorderDeadline).getTime() < now)
    return 'closed'
  return 'open'
}

export const formatDeadline = (value) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value)) + ' WIB'

export const formatRating = (value) => value.toFixed(1).replace('.', ',')

export const sortLabels = {
  newest: 'Terbaru',
  'price-asc': 'Harga terendah',
  'price-desc': 'Harga tertinggi',
  rating: 'Rating tertinggi',
  sold: 'Terlaris',
}
