import { revalidatePath, revalidateTag } from 'next/cache'
import {
  isAdminRequest,
  isSellerAccountRequest,
  productsRead,
  sellerOwnsProduct,
} from '../access/appAccess.js'

const enforceSellerOwnership = async ({ data, operation, originalDoc, req }) => {
  if (!data || !isSellerAccountRequest(req) || !req.user) return data

  const profiles = await req.payload.find({
    collection: 'sellers',
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
    where: { owner: { equals: req.user.id } },
  })
  const profile = profiles.docs[0]
  if (!profile) throw new Error('Profil penjual tidak ditemukan.')

  if (operation === 'update') {
    const originalSeller =
      typeof originalDoc?.seller === 'object' ? originalDoc.seller.id : originalDoc?.seller
    if (originalSeller !== profile.id) throw new Error('Produk ini bukan milik akun penjual.')
  }

  const imageIds = Array.isArray(data.images)
    ? data.images.map((image) =>
        typeof image === 'object' && image && 'id' in image ? image.id : image,
      )
    : []
  if (imageIds.length) {
    const ownedMedia = await req.payload.find({
      collection: 'media',
      depth: 0,
      limit: imageIds.length,
      overrideAccess: true,
      req,
      where: {
        and: [{ id: { in: imageIds } }, { owner: { equals: req.user.id } }],
      },
    })
    if (ownedMedia.totalDocs !== imageIds.length) {
      throw new Error('Semua foto produk harus diunggah oleh akun penjual ini.')
    }
  }

  data.seller = profile.id
  data.faculty = profile.faculty
  if (operation === 'create') data.soldCount = 0
  return data
}

const revalidateProducts = ({ doc, req }) => {
  if (req.context.skipRevalidate) return doc
  revalidateTag('danucuan-products', 'max')
  revalidatePath('/')
  revalidatePath('/produk')
  revalidatePath('/penjual')
  revalidatePath('/penjual/produk')
  revalidatePath('/penjual/dashboard')
  req.payload.logger.info(`Refreshed product views after updating ${doc.name}`)
  return doc
}

const revalidateProductsAfterDelete = ({ doc, req }) => {
  revalidateTag('danucuan-products', 'max')
  revalidatePath('/')
  revalidatePath('/produk')
  revalidatePath('/penjual')
  revalidatePath('/penjual/produk')
  req.payload.logger.info(`Refreshed product views after deleting ${doc.name}`)
  return doc
}

const preventDeletingOrderedProducts = async ({ id, req }) => {
  const linkedOrders = await req.payload.count({
    collection: 'orders',
    overrideAccess: true,
    req,
    where: { product: { equals: id } },
  })
  if (linkedOrders.totalDocs > 0) {
    throw new Error('Produk dengan riwayat pesanan tidak dapat dihapus.')
  }
}

export const Products = {
  slug: 'products',
  labels: { singular: 'Product', plural: 'Products' },
  access: {
    create: ({ req }) => isAdminRequest(req) || isSellerAccountRequest(req),
    read: productsRead,
    update: sellerOwnsProduct,
    delete: sellerOwnsProduct,
  },
  admin: {
    group: 'Marketplace',
    useAsTitle: 'name',
    defaultColumns: ['name', 'seller', 'price', 'stock', 'status', 'soldCount'],
    listSearchableFields: ['name', 'description'],
  },
  defaultSort: '-soldCount',
  hooks: {
    beforeValidate: [enforceSellerOwnership],
    beforeDelete: [preventDeletingOrderedProducts],
    afterChange: [revalidateProducts],
    afterDelete: [revalidateProductsAfterDelete],
  },
  fields: [
    { name: 'name', type: 'text', required: true, index: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    { name: 'description', type: 'textarea', required: true, maxLength: 600 },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      maxRows: 4,
    },
    {
      name: 'price',
      type: 'number',
      required: true,
      min: 1000,
      admin: { step: 500 },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Makanan', value: 'makanan' },
        { label: 'Minuman', value: 'minuman' },
        { label: 'Camilan', value: 'camilan' },
        { label: 'Dessert', value: 'dessert' },
        { label: 'Lainnya', value: 'lainnya '},
      ],
    },
    {
      name: 'faculty',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Ilmu Komunikasi', value: 'ilmu-komunikasi' },
        { label: 'Ilmu Komputer', value: 'ilmu-komputer' },
        { label: 'Ekonomi & Bisnis', value: 'ekonomi-bisnis' },
        { label: 'Desain & Seni Kreatif', value: 'desain-seni-kreatif' },
        { label: 'Teknik', value: 'teknik' },
      ],
    },
    { name: 'seller', type: 'relationship', relationTo: 'sellers', required: true },
    { name: 'stock', type: 'number', required: true, min: 0, defaultValue: 0 },
    {
      name: 'soldCount',
      type: 'number',
      required: true,
      min: 0,
      defaultValue: 0,
      admin: { description: 'Jumlah terjual (otomatis).', readOnly: true },
      // Hanya admin (atau hook server dengan overrideAccess) yang boleh mengubah.
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      index: true,
      defaultValue: 'available',
      options: [
        { label: 'Tersedia', value: 'available' },
        { label: 'Pre-Order', value: 'preorder' },
        { label: 'Habis', value: 'sold-out' },
      ],
    },
    { name: 'preorderNote', type: 'text', maxLength: 100 },
    {
      name: 'condition',
      type: 'select',
      defaultValue: 'fresh',
      // Tidak lagi dipakai di aplikasi. Field dibiarkan agar skema database tidak berubah.
      admin: { hidden: true },
      options: [
        { label: 'Dibuat Segar', value: 'fresh' },
        { label: 'Siap Saji', value: 'ready-to-eat' },
        { label: 'Kemasan', value: 'packaged' },
      ],
    },
    {
      name: 'preorderOpen',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Buka/tutup PO. Hanya berlaku jika status produk Pre-Order.' },
    },
    {
      name: 'preorderDeadline',
      type: 'date',
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        description: 'Batas akhir pemesanan PO. Setelah lewat, pesanan baru otomatis ditolak.',
      },
    },
    {
      name: 'isFeatured',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { description: 'Tampilkan sebagai produk unggulan di beranda.', position: 'sidebar' },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
    {
      name: 'clickCount',
      type: 'number',
      min: 0,
      defaultValue: 0,
      admin: { description: 'Jumlah klik detail produk (otomatis).', readOnly: true },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
    {
      name: 'ratingAverage',
      type: 'number',
      min: 0,
      max: 5,
      defaultValue: 0,
      admin: { readOnly: true },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
    {
      name: 'ratingCount',
      type: 'number',
      min: 0,
      defaultValue: 0,
      admin: { readOnly: true },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
    { name: 'isActive', type: 'checkbox', required: true, defaultValue: true, index: true },
  ],
}