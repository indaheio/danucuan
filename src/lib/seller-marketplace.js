import 'server-only'

import { getPayloadClient } from '@/lib/payload'
import { normalizeProduct } from '@/lib/marketplace'

export async function getSellerProfile(user) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'sellers',
    depth: 0,
    limit: 1,
    overrideAccess: false,
    user,
    where: { owner: { equals: user.id } },
  })
  return result.docs[0] ?? null
}

export async function getSellerProducts(user) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    depth: 2,
    limit: 100,
    overrideAccess: false,
    sort: '-createdAt',
    user,
    // Akses baca produk bersifat publik, jadi filter kepemilikan harus eksplisit di sini.
    where: { 'seller.owner': { equals: user.id } },
  })
  return result.docs.map(normalizeProduct).filter(Boolean)
}

export async function getSellerProduct(user, id) {
  const payload = await getPayloadClient()
  try {
    const result = await payload.find({
      collection: 'products',
      depth: 2,
      limit: 1,
      overrideAccess: false,
      user,
      where: {
        and: [{ id: { equals: id } }, { 'seller.owner': { equals: user.id } }],
      },
    })
    return result.docs[0] ?? null
  } catch {
    return null
  }
}

export async function getSellerOrders(user) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'orders',
    depth: 1,
    limit: 100,
    overrideAccess: false,
    sort: '-createdAt',
    user,
  })
  return result.docs.map((order) => ({
    buyerName: order.buyerName,
    buyerWhatsApp: order.buyerWhatsApp,
    createdAt: order.createdAt,
    id: order.id,
    orderCode: order.orderCode,
    processingStatus: order.processingStatus,
    productName: order.productName,
    quantity: order.quantity,
    status: order.status,
    total: order.total,
    unitPrice: order.unitPrice,
  }))
}

export async function getSellerOrder(user, id) {
  const payload = await getPayloadClient()
  try {
    const order = await payload.findByID({
      collection: 'orders',
      depth: 1,
      id,
      overrideAccess: false,
      user,
    })
    return {
      buyerName: order.buyerName,
      buyerWhatsApp: order.buyerWhatsApp,
      createdAt: order.createdAt,
      id: order.id,
      orderCode: order.orderCode,
      processingStatus: order.processingStatus,
      productName: order.productName,
      quantity: order.quantity,
      status: order.status,
      total: order.total,
      unitPrice: order.unitPrice,
    }
  } catch {
    return null
  }
}
