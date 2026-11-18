import { appUserOwnsDocument, isAppUserRequest } from '../access/appAccess.js'

export const Favorites = {
  slug: 'favorites',
  labels: { singular: 'Favorite', plural: 'Favorites' },
  access: {
    admin: () => false,
    create: ({ req }) => isAppUserRequest(req),
    read: appUserOwnsDocument('buyer'),
    update: appUserOwnsDocument('buyer'),
    delete: appUserOwnsDocument('buyer'),
  },
  admin: { hidden: true },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !req.user || !data?.product) return data
        const productId =
          typeof data.product === 'object' && data.product !== null ? data.product.id : data.product
        const duplicate = await req.payload.find({
          collection: 'favorites',
          overrideAccess: true,
          depth: 0,
          limit: 1,
          where: {
            and: [{ buyer: { equals: req.user.id } }, { product: { equals: productId } }],
          },
        })
        if (duplicate.totalDocs > 0) {
          throw new Error('Produk ini sudah ada di favorit.')
        }
        return data
      },
    ],
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create' && req.user?.collection === 'users') {
          data.buyer = req.user.id
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
      access: { create: ({ req }) => isAppUserRequest(req), update: () => false },
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
      index: true,
    },
  ],
}
