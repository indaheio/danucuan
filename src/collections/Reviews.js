import { revalidatePath, revalidateTag } from 'next/cache'
import { appUserOwnsDocument, isAdminRequest, isAppUserRequest } from '../access/appAccess.js'

const refreshProductRating = async (productId, req) => {
  const reviews = await req.payload.find({
    collection: 'reviews',
    depth: 0,
    limit: 1000,
    overrideAccess: true,
    pagination: false,
    req,
    where: { product: { equals: productId } },
  })
  const count = reviews.docs.length
  const average = count ? reviews.docs.reduce((sum, review) => sum + review.rating, 0) / count : 0
  await req.payload.update({
    collection: 'products',
    data: { ratingAverage: Math.round(average * 10) / 10, ratingCount: count },
    id: productId,
    overrideAccess: true,
    req,
  })
  revalidateTag('danucuan-products', 'max')
  revalidatePath('/')
  revalidatePath('/produk')
}

const idOf = (value) => (typeof value === 'object' && value !== null ? value.id : value)

const afterChange = async ({ doc, req }) => {
  await refreshProductRating(idOf(doc.product), req)
  return doc
}

const afterDelete = async ({ doc, req }) => {
  await refreshProductRating(idOf(doc.product), req)
  return doc
}

export const Reviews = {
  slug: 'reviews',
  labels: { singular: 'Review', plural: 'Reviews' },
  access: {
    admin: ({ req }) => isAdminRequest(req),
    create: ({ req }) => isAppUserRequest(req),
    read: () => true,
    update: appUserOwnsDocument('buyer'),
    delete: appUserOwnsDocument('buyer'),
  },
  admin: {
    group: 'Marketplace',
    defaultColumns: ['product', 'buyerName', 'rating', 'createdAt'],
    useAsTitle: 'buyerName',
  },
  defaultSort: '-createdAt',
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (!data || operation !== 'create') return data
        if (req.user?.collection !== 'users')
          throw new Error('Masuk sebagai pembeli untuk memberi ulasan.')
        const productId = idOf(data.product)
        const rating = Number(data.rating)
        if (!productId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
          throw new Error('Rating harus berupa angka 1 sampai 5.')
        }
        const completed = await req.payload.count({
          collection: 'orders',
          overrideAccess: true,
          req,
          where: {
            and: [
              { buyer: { equals: req.user.id } },
              { product: { equals: productId } },
              { status: { equals: 'valid' } },
              { processingStatus: { equals: 'completed' } },
            ],
          },
        })
        if (completed.totalDocs === 0) {
          throw new Error('Ulasan hanya dapat diberikan setelah pesanan produk ini selesai.')
        }
        const duplicate = await req.payload.count({
          collection: 'reviews',
          overrideAccess: true,
          req,
          where: { and: [{ buyer: { equals: req.user.id } }, { product: { equals: productId } }] },
        })
        if (duplicate.totalDocs > 0) throw new Error('Kamu sudah memberi ulasan untuk produk ini.')
        data.buyer = req.user.id
        data.buyerName = req.user.name
        data.rating = rating
        data.comment = String(data.comment ?? '')
          .trim()
          .slice(0, 400)
        return data
      },
    ],
    afterChange: [afterChange],
    afterDelete: [afterDelete],
  },
  fields: [
    { name: 'product', type: 'relationship', relationTo: 'products', required: true, index: true },
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      access: { create: () => false, update: () => false },
    },
    {
      name: 'buyerName',
      type: 'text',
      access: { create: () => false, update: () => false },
    },
    { name: 'rating', type: 'number', required: true, min: 1, max: 5 },
    { name: 'comment', type: 'textarea', maxLength: 400 },
  ],
}
