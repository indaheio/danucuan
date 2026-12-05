import 'server-only'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

export async function clientIp() {
  const list = await headers()
  return (
    list.get('x-forwarded-for')?.split(',')[0]?.trim() || list.get('x-real-ip') || 'unknown'
  )
}

export async function hitRateLimit(bucket, { limit, windowMs }) {
  try {
    const payload = await getPayloadClient()
    const key = `${bucket}:${await clientIp()}`
    const now = Date.now()
    const found = await payload.find({
      collection: 'rate-limits',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: { key: { equals: key } },
    })
    const row = found.docs[0]
    const resetAt = new Date(now + windowMs).toISOString()

    if (!row) {
      await payload.create({
        collection: 'rate-limits',
        data: { count: 1, key, resetAt },
        overrideAccess: true,
      })
      return { limited: false }
    }
    if (new Date(row.resetAt).getTime() < now) {
      await payload.update({
        collection: 'rate-limits',
        data: { count: 1, resetAt },
        id: row.id,
        overrideAccess: true,
      })
      return { limited: false }
    }
    if (row.count >= limit) return { limited: true }
    await payload.update({
      collection: 'rate-limits',
      data: { count: row.count + 1 },
      id: row.id,
      overrideAccess: true,
    })
    return { limited: false }
  } catch {
    return { limited: false }
  }
}

export const RATE_LIMIT_MESSAGE = 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.'