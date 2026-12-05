import { adminsOnly } from '../access/appAccess.js'

export const RateLimits = {
  slug: 'rate-limits',
  labels: { singular: 'Rate Limit', plural: 'Rate Limits' },
  access: {
    create: () => false,
    read: adminsOnly,
    update: () => false,
    delete: adminsOnly,
  },
  admin: { group: 'System', useAsTitle: 'key', defaultColumns: ['key', 'count', 'resetAt'] },
  timestamps: false,
  versions: false,
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 1 },
    { name: 'resetAt', type: 'date', required: true },
  ],
}