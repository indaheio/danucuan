import {
  adminsOnly,
  adminsOrPublicRead,
  isAdminRequest,
  sellerOwnsProfile,
} from '../access/appAccess.js'

export const Sellers = {
  slug: 'sellers',
  labels: { singular: 'Seller', plural: 'Sellers' },
  access: {
    create: adminsOnly,
    read: adminsOrPublicRead,
    update: sellerOwnsProfile,
    delete: adminsOnly,
  },
  admin: {
    group: 'Marketplace',
    useAsTitle: 'name',
    defaultColumns: ['name', 'faculty', 'whatsapp'],
  },
  fields: [
    { name: 'name', type: 'text', required: true, index: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    {
      name: 'faculty',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Ilmu Komunikasi', value: 'ilmu-komunikasi' },
        { label: 'Ilmu Komputer', value: 'ilmu-komputer' },
        { label: 'Ekonomi & Bisnis', value: 'ekonomi-bisnis' },
        { label: 'Desain & Seni Kreatif', value: 'desain-seni-kreatif' },
        { label: 'Teknik', value: 'teknik' },
      ],
    },
    {
      name: 'whatsapp',
      type: 'text',
      maxLength: 20,
      admin: { description: 'Opsional saat daftar. Wajib diisi sebelum bisa menerima pesanan.' },
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'seller-accounts',
      unique: true,
      index: true,
      admin: { position: 'sidebar' },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
  ],
}
