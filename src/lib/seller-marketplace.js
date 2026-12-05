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