import 'server-only'

import { cookies } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

const SESSION_COOKIE = 'seller-session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7

export const sellerAuth = {
  async currentUser() {
    const token = (await cookies()).get(SESSION_COOKIE)?.value
    if (!token) return null

    const payload = await getPayloadClient()
    const authHeaders = new Headers({ Authorization: `JWT ${token}` })
    const { user } = await payload.auth({ headers: authHeaders })
    if (!user || user.collection !== 'seller-accounts') return null
    return user
  },

  async login(email, password) {
    const payload = await getPayloadClient()
    const result = await payload.login({
      collection: 'seller-accounts',
      data: { email, password },
      overrideAccess: false,
    })
    if (!result.token || !result.user || result.user.collection !== 'seller-accounts') {
      throw new Error('Email atau kata sandi tidak sesuai.')
    }

    ;(await cookies()).set(SESSION_COOKIE, result.token, {
      httpOnly: true,
      maxAge: SESSION_MAX_AGE,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })
    return result.user
  },

  async register(data) {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'seller-accounts',
      data,
      overrideAccess: false,
    })
    return this.login(data.email, data.password)
  },

  async logout() {
    ;(await cookies()).delete(SESSION_COOKIE)
  },
}
