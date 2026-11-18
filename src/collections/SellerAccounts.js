import { adminsOnly, isAdminRequest, isSellerAccountRequest } from '../access/appAccess.js'

const createSellerProfile = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc

  await req.payload.create({
    collection: 'sellers',
    data: {
      description: doc.description,
      faculty: doc.faculty,
      name: doc.storeName,
      owner: doc.id,
      slug: String(doc.storeName)
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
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
  auth: true,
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
