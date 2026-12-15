import 'server-only'

import { cookies } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

const SESSION_COOKIE = 'app-session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 7

export const appAuth = {
  async currentUser() {
    const token = (await cookies()).get(SESSION_COOKIE)?.value
    if (!token) return null

    const payload = await getPayloadClient()
    const authHeaders = new Headers({ Authorization: `JWT ${token}` })
    const { user } = await payload.auth({ headers: authHeaders })
    if (!user || user.collection !== 'users') return null
    return user
  },

  async login(email, password) {
    const payload = await getPayloadClient()
    const result = await payload.login({
      collection: 'users',
      data: { email, password },
      overrideAccess: false,
    })
    if (!result.token || !result.user || result.user.collection !== 'users') {
      throw new Error('Email atau kata sandi tidak sesuai.')
    }

    ; (await cookies()).set(SESSION_COOKIE, result.token, {
      httpOnly: true,
      maxAge: SESSION_MAX_AGE,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    })
    return result.user
  },

  // Daftar tidak otomatis login: pembeli harus masuk manual setelahnya.
  async register(data) {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'users',
      data,
      overrideAccess: false,
    })
  },

  async logout() {
    ; (await cookies()).delete(SESSION_COOKIE)
  },
}