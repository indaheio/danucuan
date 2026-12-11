import { randomUUID } from 'crypto'
import {
  adminsOnly,
  isAdminRequest,
  isSellerAccountRequest,
  sellerCanReadOrder,
  sellerOwnsOrder,
} from '../access/appAccess.js'
import { recordSale, releaseStock, reserveStock } from '../lib/stock.js'
import { WHATSAPP_ERROR, cleanWhatsApp, isValidWhatsApp } from '../lib/whatsapp.js'

const immutable = { create: () => false, update: () => false }
const sellerWorkflowAccess = ({ req }) => isAdminRequest(req) || isSellerAccountRequest(req)
const MAX_PENDING_ORDERS_PER_BUYER = 5
const idOf = (value) => (typeof value === 'object' && value !== null ? value.id : value)
const normalizeWhatsApp = (value) => String(value ?? '').replace(/\D/g, '')
const processingTransitions = {
  cancelled: [],
  completed: [],
  processing: ['completed', 'cancelled'],
  waiting: ['processing', 'cancelled'],
}

export const Orders = {
  slug: 'orders',
  labels: { singular: 'Order', plural: 'Orders' },
  access: {
    create: () => true,
    read: sellerCanReadOrder,
    update: sellerOwnsOrder,
    delete: adminsOnly,
  },
  admin: {
    group: 'Marketplace',
    useAsTitle: 'orderCode',
    defaultColumns: ['orderCode', 'buyerName', 'productName', 'quantity', 'total', 'status'],
  },
  defaultSort: '-createdAt',
  hooks: {
    beforeValidate: [
      async ({ data, operation, originalDoc, req }) => {
        if (!data) return data
        if (operation === 'update' && isSellerAccountRequest(req)) {
          // Payload memberi `data` yang sudah digabung dengan dokumen lama, jadi yang dicek
          // adalah perubahan nyata terhadap originalDoc, bukan sekadar field yang ada di data.
          const originalStatus = originalDoc?.status
          const originalProcessing = originalDoc?.processingStatus
          const statusChanged = data.status !== undefined && data.status !== originalStatus
          const processingChanged =
            data.processingStatus !== undefined && data.processingStatus !== originalProcessing

          if (statusChanged && originalStatus && originalStatus !== 'pending') {
            throw new Error('Pesanan yang sudah divalidasi tidak dapat divalidasi ulang.')
          }
          if (
            processingChanged &&
            originalStatus &&
            originalStatus !== 'valid' &&
            data.status !== 'valid'
          ) {
            throw new Error('Proses hanya dapat diperbarui setelah pesanan diterima.')
          }
          if (processingChanged && originalProcessing) {
            const current = originalProcessing
            const allowed = processingTransitions[current] ?? []
            if (!allowed.includes(data.processingStatus)) {
              throw new Error('Perubahan status proses tidak diperbolehkan.')
            }
          }
          if (statusChanged && data.status === 'invalid') data.processingStatus = 'cancelled'
          return data
        }
        if (operation !== 'create') return data
        if (req.user?.collection !== 'users') {
          throw new Error('Masuk terlebih dahulu untuk membuat pesanan.')
        }

        const productId =
          typeof data.product === 'object' && data.product !== null ? data.product.id : data.product
        const quantity = Number(data.quantity)
        const checkoutKey = String(data.checkoutKey ?? '').trim()
        if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
          throw new Error('Produk atau jumlah pesanan tidak valid.')
        }
        if (!/^[a-f0-9-]{20,80}$/i.test(checkoutKey)) {
          throw new Error('Identitas checkout tidak valid.')
        }

        const product = await req.payload.findByID({
          collection: 'products',
          id: productId,
          depth: 1,
          overrideAccess: true,
          req,
        })
        if (!product.isActive || product.status === 'sold-out' || product.stock < quantity) {
          throw new Error('Stok produk tidak mencukupi.')
        }
        if (product.status === 'preorder') {
          if (product.preorderOpen === false) {
            throw new Error('PO untuk produk ini sedang ditutup oleh penjual.')
          }
          if (
            product.preorderDeadline &&
            new Date(product.preorderDeadline).getTime() < Date.now()
          ) {
            throw new Error('Batas waktu PO sudah lewat. Pesanan baru tidak dapat dibuat.')
          }
        }

        const seller =
          typeof product.seller === 'object' && product.seller !== null
            ? product.seller
            : await req.payload.findByID({
                collection: 'sellers',
                id: product.seller,
                depth: 0,
                overrideAccess: true,
                req,
              })
          if (!seller.whatsapp) {
            throw new Error(
              'Penjual belum melengkapi nomor WhatsApp, jadi pesanan belum bisa dibuat. Coba lagi nanti.',
            )
          }

        data.orderCode = `DNC-${randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase()}`
        data.productName = product.name
        data.productAvailabilitySnapshot = product.status
        data.unitPrice = product.price
        data.total = product.price * quantity
        data.sellerName = seller.name
        data.sellerWhatsApp = seller.whatsapp
        data.status = 'pending'
        data.processingStatus = 'waiting'

        if (req.user?.collection === 'users') {
          const buyerWhatsApp = isValidWhatsApp(req.user.whatsapp)
            ? cleanWhatsApp(req.user.whatsapp)
            : cleanWhatsApp(data.guestWhatsApp)
          if (!isValidWhatsApp(buyerWhatsApp)) {
            throw new Error(`Nomor WhatsApp wajib diisi. ${WHATSAPP_ERROR}`)
          }
          data.buyer = req.user.id
          data.buyerName = req.user.name
          data.buyerWhatsApp = buyerWhatsApp
          data.buyerVerification = normalizeWhatsApp(buyerWhatsApp)
        } else {
          const guestWhatsApp = cleanWhatsApp(data.guestWhatsApp)
          if (guestName.length < 2 || !isValidWhatsApp(guestWhatsApp)) {
            throw new Error(`Nama wajib diisi. ${WHATSAPP_ERROR}`)
          }
          data.buyerName = guestName
          data.buyerWhatsApp = guestWhatsApp
          data.buyerVerification = normalizeWhatsApp(guestWhatsApp)
        }

        const pendingOrders = await req.payload.count({
          collection: 'orders',
          overrideAccess: true,
          req,
          where: {
            and: [
              { buyerVerification: { equals: data.buyerVerification } },
              { status: { equals: 'pending' } },
            ],
          },
        })
        if (pendingOrders.totalDocs >= MAX_PENDING_ORDERS_PER_BUYER) {
          throw new Error(
            'Kamu masih punya terlalu banyak pesanan yang menunggu konfirmasi. Selesaikan dulu pesanan sebelumnya.',
          )
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (req.context.skipOrderInventory) return doc
        const productId = idOf(doc.product)

        // Pesanan baru: kurangi stok secara atomik. Jika stok sudah habis (pesanan bersamaan),
        // error dilempar sehingga transaksi pembuatan pesanan dibatalkan.
        if (operation === 'create') {
          const remaining = await reserveStock(req.payload, productId, doc.quantity)
          if (remaining === 0) {
            await req.payload.update({
              collection: 'products',
              data: { status: 'sold-out' },
              id: productId,
              overrideAccess: true,
              req,
            })
          }
          return doc
        }

        if (operation !== 'update') return doc
        const shouldRelease =
          !doc.stockReleased && (doc.status === 'invalid' || doc.processingStatus === 'cancelled')
        const shouldRecordSale =
          !doc.saleRecorded && doc.status === 'valid' && doc.processingStatus === 'completed'
        if (!shouldRelease && !shouldRecordSale) return doc

        if (shouldRelease) {
          const remaining = await releaseStock(req.payload, productId, doc.quantity)
          const product = await req.payload.findByID({
            collection: 'products',
            depth: 0,
            id: productId,
            overrideAccess: true,
            req,
          })
          if (product.status === 'sold-out' && remaining > 0) {
            await req.payload.update({
              collection: 'products',
              data: { status: doc.productAvailabilitySnapshot ?? 'available' },
              id: productId,
              overrideAccess: true,
              req,
            })
          }
        } else {
          await recordSale(req.payload, productId, doc.quantity)
        }
        await req.payload.update({
          collection: 'orders',
          context: { skipOrderInventory: true },
          data: shouldRelease ? { stockReleased: true } : { saleRecorded: true },
          id: doc.id,
          overrideAccess: true,
          req,
        })
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'orderCode',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: immutable,
    },
    {
      name: 'checkoutKey',
      type: 'text',
      unique: true,
      index: true,
      access: {
        read: ({ req }) => isAdminRequest(req),
        update: () => false,
      },
    },
    {
      name: 'buyer',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      access: immutable,
    },
    { name: 'guestName', type: 'text', maxLength: 80, access: { update: () => false } },
    { name: 'guestWhatsApp', type: 'text', maxLength: 20, access: { update: () => false } },
    {
      name: 'buyerName',
      type: 'text',
      required: true,
      access: immutable,
    },
    {
      name: 'buyerWhatsApp',
      type: 'text',
      required: true,
      access: immutable,
    },
    {
      name: 'buyerVerification',
      type: 'text',
      index: true,
      access: {
        ...immutable,
        read: ({ req }) => isAdminRequest(req),
      },
      admin: { hidden: true },
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
      access: { update: () => false },
    },
    {
      name: 'productName',
      type: 'text',
      required: true,
      access: immutable,
    },
    {
      name: 'productAvailabilitySnapshot',
      type: 'select',
      access: immutable,
      admin: { hidden: true },
      options: [
        { label: 'Tersedia', value: 'available' },
        { label: 'Pre-Order', value: 'preorder' },
        { label: 'Habis', value: 'sold-out' },
      ],
    },
    {
      name: 'quantity',
      type: 'number',
      required: true,
      min: 1,
      max: 99,
      access: { update: () => false },
    },
    {
      name: 'unitPrice',
      type: 'number',
      required: true,
      access: immutable,
    },
    {
      name: 'total',
      type: 'number',
      required: true,
      access: immutable,
    },
    {
      name: 'sellerName',
      type: 'text',
      required: true,
      access: immutable,
    },
    {
      name: 'sellerWhatsApp',
      type: 'text',
      required: true,
      access: immutable,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      access: {
        create: () => false,
        update: sellerWorkflowAccess,
      },
      options: [
        { label: 'Menunggu Konfirmasi', value: 'pending' },
        { label: 'Valid', value: 'valid' },
        { label: 'Tidak Valid', value: 'invalid' },
      ],
    },
    {
      name: 'processingStatus',
      type: 'select',
      required: true,
      defaultValue: 'waiting',
      index: true,
      access: {
        create: () => false,
        update: sellerWorkflowAccess,
      },
      options: [
        { label: 'Menunggu Diproses', value: 'waiting' },
        { label: 'Diproses', value: 'processing' },
        { label: 'Selesai', value: 'completed' },
        { label: 'Dibatalkan', value: 'cancelled' },
      ],
    },
    {
      name: 'stockReleased',
      type: 'checkbox',
      defaultValue: false,
      access: {
        ...immutable,
        read: ({ req }) => isAdminRequest(req),
      },
      admin: { hidden: true },
    },
    {
      name: 'saleRecorded',
      type: 'checkbox',
      defaultValue: false,
      access: {
        ...immutable,
        read: ({ req }) => isAdminRequest(req),
      },
      admin: { hidden: true },
    },
  ],
}
