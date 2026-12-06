import { adminsOnly, isAdminRequest, isSellerAccountRequest } from '../access/appAccess.js'
import { CAMPUS_EMAIL_MESSAGE, isCampusEmail } from '../lib/campus-email.js'

const createSellerProfile = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc

  await req.payload.create({
    collection: 'sellers',
    data: {
      description: doc.description,
      faculty: doc.faculty,
      name: doc.storeName,
      owner: doc.id,
      // Akhiran id menjamin slug tidak kosong (nama toko berisi emoji/huruf non-Latin) dan tidak bentrok.
      slug: `${
        String(doc.storeName)
          .toLowerCase()
          .normalize('NFKD')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'toko'
      }-${String(doc.id).slice(0, 6)}`,
      whatsapp: doc.whatsapp,
    },
    draft: false,
    overrideAccess: true,
    req,
  })

  return doc
}

export const SellerAccounts = {
  slug: 'seller-accounts',
  labels: { singular: 'Seller Account', plural: 'Seller Accounts' },
  auth: {
    // Harus sama dengan umur cookie sesi (7 hari); default Payload hanya 2 jam.
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 8,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    admin: ({ req }) => isAdminRequest(req),
    create: () => true,
    delete: adminsOnly,
    read: ({ req }) => {
      if (isAdminRequest(req)) return true
      if (!isSellerAccountRequest(req) || !req.user) return false
      return { id: { equals: req.user.id } }
    },
    update: ({ req }) => {
      if (isAdminRequest(req)) return true
      if (!isSellerAccountRequest(req) || !req.user) return false
      return { id: { equals: req.user.id } }
    },
  },
  admin: {
    group: 'Marketplace',
    hidden: true,
    useAsTitle: 'storeName',
  },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (!data) return data
        if (typeof data.email === 'string') data.email = data.email.trim().toLowerCase()
        // Akun penjual wajib memakai email kampus UMB (admin dikecualikan).
        if (operation === 'create' && !isAdminRequest(req) && !isCampusEmail(data.email)) {
          throw new Error(CAMPUS_EMAIL_MESSAGE)
        }
        if (operation === 'create' || data.password !== undefined) {
          if (typeof data.password !== 'string' || data.password.length < 8) {
            throw new Error('Kata sandi minimal 8 karakter.')
          }
        }
        if (data.whatsapp && !/^[0-9+ -]{8,20}$/.test(String(data.whatsapp))) {
          throw new Error('Nomor WhatsApp tidak valid.')
        }
        return data
      },
    ],
    afterChange: [createSellerProfile],
  },
  fields: [
    { name: 'storeName', type: 'text', required: true, maxLength: 80 },
    {
      name: 'faculty',
      type: 'select',
      required: true,
      options: [
        { label: 'Ilmu Komunikasi', value: 'ilmu-komunikasi' },
        { label: 'Ilmu Komputer', value: 'ilmu-komputer' },
        { label: 'Ekonomi & Bisnis', value: 'ekonomi-bisnis' },
        { label: 'Desain & Seni Kreatif', value: 'desain-seni-kreatif' },
        { label: 'Teknik', value: 'teknik' },
      ],
    },
    { name: 'whatsapp', type: 'text', required: true, maxLength: 20 },
    { name: 'description', type: 'textarea', maxLength: 300 },
  ],
}