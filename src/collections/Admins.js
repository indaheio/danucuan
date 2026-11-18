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
  auth: true,
  fields: [],
  versions: false,
}
