import { adminsOnly } from '../access/appAccess.js'

export const Admins = {
  slug: 'admins',
  access: {
    // Admin pertama dibuat lewat layar "Create first user" di /admin
    create: adminsOnly,
    delete: adminsOnly,
    read: adminsOnly,
    update: adminsOnly,
  },
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 8,
    lockTime: 10 * 60 * 1000,
  },
  fields: [],
  versions: false,
}
