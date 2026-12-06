import { revalidatePath, revalidateTag } from 'next/cache'
import path from 'path'
import { createFolderField, createTagField } from 'payload'
import { fileURLToPath } from 'url'
import { isAdminRequest, isSellerAccountRequest, sellerOwnsProfile } from '../access/appAccess.js'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export const Media = {
  slug: 'media',
  access: {
    create: ({ req }) => isAdminRequest(req) || isSellerAccountRequest(req),
    delete: sellerOwnsProfile,
    read: () => true,
    update: sellerOwnsProfile,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'seller-accounts',
      index: true,
      // Tidak memakai field-level access: akses ke field ini dijaga hook beforeValidate di bawah.
      // (Access `create: admin saja` membuat owner yang diisi hook ikut terhapus, sehingga foto
      // penjual tidak punya pemilik dan produk gagal disimpan.)
      admin: { position: 'sidebar' },
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (!data || isAdminRequest(req)) return data
        if (isSellerAccountRequest(req) && req.user) {
          // Penjual: pemilik selalu akun yang sedang masuk dan tidak bisa diubah.
          if (operation === 'create') data.owner = req.user.id
          else delete data.owner
        } else {
          delete data.owner
        }
        return data
      },
    ],
    afterChange: [
      ({ doc }) => {
        revalidateTag('danucuan-products', 'max')
        revalidatePath('/')
        revalidatePath('/produk')
        revalidatePath('/penjual')
        revalidatePath('/penjual/produk')
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateTag('danucuan-products', 'max')
        revalidatePath('/')
        revalidatePath('/produk')
        revalidatePath('/penjual')
        revalidatePath('/penjual/produk')
        return doc
      },
    ],
  },
    upload: {
    // Hanya gambar raster. SVG/HTML sengaja tidak diizinkan (risiko XSS dari domain sendiri).
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
    // Lokal: folder /media di root proyek. Di Vercel filesystem read-only kecuali /tmp
    // (foto asli tetap disimpan di Vercel Blob lewat plugin storage).
    staticDir: process.env.VERCEL ? '/tmp/media' : path.resolve(dirname, '../../media'),
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      return headers
    },
  },
}