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
