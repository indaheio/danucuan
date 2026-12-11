import { isAdminRequest, isAppUserRequest } from '../access/appAccess.js'

import { isCampusEmail } from '../lib/campus-email.js'
import { isValidProdi } from '../lib/prodi.js'

export { CAMPUS_EMAIL_DOMAINS, isCampusEmail } from '../lib/campus-email.js'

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
      ({ data, operation, originalDoc }) => {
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
        // Nilai lama yang tidak diubah dibiarkan; nilai baru harus ada di daftar dropdown.
        if (data.prodi && data.prodi !== originalDoc?.prodi && !isValidProdi(data.prodi)) {
          throw new Error('Program studi tidak valid.')
        }
        if (data.whatsapp && !/^[0-9+ -]{8,13}$/.test(String(data.whatsapp))) {
          throw new Error('Nomor WhatsApp tidak valid (8-13 karakter).')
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
      maxLength: 13,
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
      admin: { readOnly: true, description: 'Otomatis: true jika memakai email kampus.' },
      hooks: {
        beforeChange: [
          ({ originalDoc, siblingData }) => {
            const email = siblingData.email ?? originalDoc?.email
            return isCampusEmail(email)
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
