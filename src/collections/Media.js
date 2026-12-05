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
      admin: { position: 'sidebar' },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && isSellerAccountRequest(req) && req.user) {
          data.owner = req.user.id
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
    // Foto disimpan di folder /media pada root proyek
    staticDir: path.resolve(dirname, '../../media'),
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      return headers
    },
  },
}
