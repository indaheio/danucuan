import 'server-only'

import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'

const isMedia = (value) => typeof value === 'object'
const isSeller = (value) => typeof value === 'object'

export function normalizeProduct(product) {
  if (!isSeller(product.seller)) return null
  const images = (product.images ?? [])
    .filter(isMedia)
    .filter((image) => Boolean(image.url && image.width && image.height))
    .map((image) => ({
      alt: image.alt,
      height: image.height,
      url: image.url,
      width: image.width,
    }))
  if (images.length === 0) return null

  return {
    category: product.category,
    clickCount: product.clickCount ?? 0,
    condition: product.condition ?? 'fresh',
    createdAt: product.createdAt,
    description: product.description,
    faculty: product.faculty,
    id: product.id,
    images,
    isFeatured: Boolean(product.isFeatured),
    name: product.name,
    preorderDeadline: product.preorderDeadline ?? null,
    preorderNote: product.preorderNote ?? '',
    preorderOpen: product.preorderOpen !== false,
    price: product.price,
    ratingAverage: product.ratingAverage ?? 0,
    ratingCount: product.ratingCount ?? 0,
    seller: {
      description: product.seller.description ?? '',
      faculty: product.seller.faculty,
      id: product.seller.id,
      name: product.seller.name,
      whatsapp: product.seller.whatsapp,
    },
    slug: product.slug,
    soldCount: product.soldCount ?? 0,
    status: product.status,
    stock: product.stock ?? 0,
  }
}

export const getProducts = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'products',
      depth: 2,
      limit: 100,
      overrideAccess: false,
      sort: '-soldCount',
      where: { isActive: { equals: true } },
    })
    return result.docs.map(normalizeProduct).filter(Boolean)
  },
  ['danucuan-products'],
  { tags: ['danucuan-products'] },
)

export async function getProductById(id) {
  const products = await getProducts()
  return products.find((product) => product.id === id) ?? null
}

export async function getFavoriteProducts(user) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'favorites',
    depth: 3,
    limit: 100,
    overrideAccess: false,
    sort: '-createdAt',
    user,
  })
  return result.docs
    .map((favorite) =>
      typeof favorite.product === 'object' ? normalizeProduct(favorite.product) : null,
    )
    .filter(Boolean)
}

export async function getSellerReviews(user) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    depth: 1,
    limit: 100,
    overrideAccess: true,
    sort: '-createdAt',
    where: { 'product.seller.owner': { equals: user.id } },
  })
  return result.docs.map((review) => ({
    buyerName: review.buyerName ?? 'Pembeli',
    comment: review.comment ?? '',
    createdAt: review.createdAt,
    id: review.id,
    productName: typeof review.product === 'object' ? (review.product?.name ?? 'Produk') : 'Produk',
    rating: review.rating,
    sellerReply: review.sellerReply ?? '',
  }))
}
