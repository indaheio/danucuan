import { isAdminRequest, isAppUserRequest } from '../access/appAccess.js'

export const CAMPUS_EMAIL_DOMAINS = ['mercubuana.ac.id', 'student.mercubuana.ac.id']
export const isCampusEmail = (email) =>
  Boolean(
    email && CAMPUS_EMAIL_DOMAINS.some((domain) => email.toLowerCase().endsWith(`@${domain}`)),
  )
export const isValidNim = (nim) => Boolean(nim && /^[0-9]{8,14}$/.test(nim))

export const Users = {
  slug: 'users',
  labels: { singular: 'Buyer', plural: 'Buyers' },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 8,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    admin: () => false,
    create: () => true,
    read: ({ req }) => {
      if (!isAppUserRequest(req) || !req.user) return false
      return { id: { equals: req.user.id } }
    },
    update: ({ req }) => {
      if (!isAppUserRequest(req) || !req.user) return false
      return { id: { equals: req.user.id } }
    },
    delete: () => false,
  },
  admin: {
    hidden: true,
    useAsTitle: 'name',
  },
  hooks: {
    // Validasi di level collection supaya tidak bisa dilewati lewat REST API langsung.
    beforeValidate: [
      ({ data, operation }) => {
        if (!data) return data
        if (typeof data.email === 'string') data.email = data.email.trim().toLowerCase()
        if (typeof data.prodi === 'string') data.prodi = data.prodi.trim()
        if (operation === 'create' || data.password !== undefined) {
          if (typeof data.password !== 'string' || data.password.length < 8) {
            throw new Error('Kata sandi minimal 8 karakter.')
          }
        }
        // Wajib saat daftar. Tidak dijadikan `required` di field agar akun lama tetap bisa login.
        if (operation === 'create' && !data.prodi) {
          throw new Error('Program studi wajib diisi.')
        }
        if (data.whatsapp && !/^[0-9+ -]{8,20}$/.test(String(data.whatsapp))) {
          throw new Error('Nomor WhatsApp tidak valid.')
        }
        if (data.nim && !isValidNim(String(data.nim).replace(/\s/g, ''))) {
          throw new Error('NIM harus berupa 8-14 digit angka.')
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 80,
    },
    {
      name: 'whatsapp',
      type: 'text',
      maxLength: 20,
    },
    {
      name: 'nim',
      type: 'text',
      maxLength: 14,
      admin: { description: 'NIM mahasiswa (opsional, 8-14 digit).' },
    },
    {
      name: 'prodi',
      type: 'text',
      maxLength: 80,
      admin: { description: 'Program studi mahasiswa.' },
    },
    {
      name: 'campusVerified',
      type: 'checkbox',
      defaultValue: false,
      admin: { readOnly: true, description: 'Otomatis: email kampus atau NIM valid.' },
      hooks: {
        beforeChange: [
          ({ originalDoc, siblingData }) => {
            const email = siblingData.email ?? originalDoc?.email
            const nim = String(siblingData.nim ?? originalDoc?.nim ?? '').replace(/\s/g, '')
            return isCampusEmail(email) || isValidNim(nim)
          },
        ],
      },
      access: {
        create: ({ req }) => isAdminRequest(req),
        update: ({ req }) => isAdminRequest(req),
      },
    },
  ],
}