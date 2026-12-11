'use server'

import { cookies } from 'next/headers'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { RATE_LIMIT_MESSAGE, hitRateLimit } from '@/lib/rate-limit'
import { bumpClickCount } from '@/lib/stock'
import { isValidProdi } from '@/lib/prodi'
import { WHATSAPP_ERROR, cleanWhatsApp, isValidWhatsApp } from '@/lib/whatsapp'

const cleanText = (value, maxLength) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const validWhatsApp = isValidWhatsApp

export async function loginAction(_previous, formData) {
  const email = cleanText(formData.get('email'), 120).toLowerCase()
  const password = cleanText(formData.get('password'), 120)
  if (!validEmail(email) || password.length < 8) {
    return { error: 'Masukkan email dan kata sandi yang valid.', ok: false }
  }
  if ((await hitRateLimit('login', { limit: 20, windowMs: 10 * 60 * 1000 })).limited) {
    return { error: RATE_LIMIT_MESSAGE, ok: false }
  }
  try {
    await appAuth.login(email, password)
    return { message: 'Berhasil masuk. Selamat datang kembali!', ok: true }
  } catch {
    return { error: 'Email atau kata sandi tidak sesuai.', ok: false }
  }
}

export async function registerAction(_previous, formData) {
  const name = cleanText(formData.get('name'), 80)
  const email = cleanText(formData.get('email'), 120).toLowerCase()
  const password = cleanText(formData.get('password'), 120)
  // const nim = cleanText(formData.get('nim'), 20).replace(/\s/g, '')
  const prodi = cleanText(formData.get('prodi'), 80)
  if (name.length < 2 || !validEmail(email) || password.length < 8) {
    return {
      error: 'Lengkapi nama, email, dan kata sandi minimal 8 karakter.',
      ok: false,
    }
  }
  if (!isValidProdi(prodi)) {
    return { error: 'Pilih program studi dari daftar.', ok: false }
  }
  // if (prodi.length < 2) {
  //   return { error: 'Program studi wajib diisi.', ok: false }
  // }
  // if (nim && !/^[0-9]{8,14}$/.test(nim)) {
  //   return { error: 'NIM harus berupa 8-14 digit angka.', ok: false }
  // }
  if ((await hitRateLimit('register', { limit: 10, windowMs: 60 * 60 * 1000 })).limited) {
    return { error: RATE_LIMIT_MESSAGE, ok: false }
  }
  try {
    await appAuth.register({ email, name, password, prodi })
    return { message: 'Akun berhasil dibuat. Kamu sudah masuk.', ok: true }
  } catch {
    return { error: 'Akun tidak dapat dibuat. Email mungkin sudah digunakan.', ok: false }
  }
}

export async function updateProfileAction(_previous, formData) {
  const user = await appAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }

  const name = cleanText(formData.get('name'), 80)
  const prodi = cleanText(formData.get('prodi'), 80)
  // const nim = cleanText(formData.get('nim'), 20).replace(/\s/g, '')
  // const whatsapp = cleanText(formData.get('whatsapp'), 20)
  // if (name.length < 2) return { error: 'Nama minimal 2 karakter.', ok: false }
  // if (prodi.length < 2) return { error: 'Program studi wajib diisi.', ok: false }
  // if (nim && !/^[0-9]{8,14}$/.test(nim)) {
  //   return { error: 'NIM harus berupa 8-14 digit angka.', ok: false }
  // }
  // if (whatsapp && !validWhatsApp(whatsapp)) {
  //   return { error: 'Nomor WhatsApp tidak valid.', ok: false }
  // }
  const whatsapp = cleanWhatsApp(cleanText(formData.get('whatsapp'), 20))
  if (name.length < 2) return { error: 'Nama minimal 2 karakter.', ok: false }
  // Prodi lama (sebelum ada dropdown) tetap boleh disimpan apa adanya.
  if (!isValidProdi(prodi) && prodi !== user.prodi) {
    return { error: 'Pilih program studi dari daftar.', ok: false }
  }
  if (whatsapp && !validWhatsApp(whatsapp)) {
    return { error: WHATSAPP_ERROR, ok: false }
  }

  try {
    const payload = await getPayloadClient()
    await payload.update({
      collection: 'users',
      data: {
        name,
        prodi,
        // ...(nim ? { nim } : {}),
        ...(whatsapp ? { whatsapp } : {}),
      },
      id: user.id,
      overrideAccess: false,
      user,
    })
    return { message: 'Profil tersimpan.', ok: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Profil tidak dapat disimpan.',
      ok: false,
    }
  }
}

export async function logoutAction() {
  await appAuth.logout()
  return { message: 'Berhasil keluar.', ok: true }
}

export async function toggleFavoriteAction(productId) {
  const user = await appAuth.currentUser()
  if (!user) return { active: false, loginRequired: true, ok: false }
  const payload = await getPayloadClient()
  const existing = await payload.find({
    collection: 'favorites',
    depth: 0,
    limit: 1,
    overrideAccess: false,
    user,
    where: { product: { equals: productId } },
  })

  if (existing.docs[0]) {
    await payload.delete({
      collection: 'favorites',
      id: existing.docs[0].id,
      overrideAccess: false,
      user,
    })
    return { active: false, loginRequired: false, ok: true }
  }

  await payload.create({
    collection: 'favorites',
    data: { buyer: user.id, product: productId },
    overrideAccess: false,
    user,
  })
  return { active: true, loginRequired: false, ok: true }
}

export async function createOrderAction(formData) {
  const user = await appAuth.currentUser()
  if (!user) return { error: 'Masuk terlebih dahulu untuk membuat pesanan.', ok: false }

  const productId = cleanText(formData.get('productId'), 100)
  const quantity = Number(formData.get('quantity'))
  // const guestWhatsApp = cleanText(formData.get('guestWhatsApp'), 20)
  const guestWhatsApp = cleanWhatsApp(cleanText(formData.get('guestWhatsApp'), 20))
  const checkoutKey = cleanText(formData.get('checkoutKey'), 80)
  if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { error: 'Produk atau jumlah pesanan tidak valid.', ok: false }
  }
  if (!/^[a-f0-9-]{20,80}$/i.test(checkoutKey)) {
    return { error: 'Sesi checkout tidak valid. Muat ulang halaman dan coba lagi.', ok: false }
  }
  // if (!user.whatsapp && !validWhatsApp(guestWhatsApp)) {
  //   return { error: 'Nomor WhatsApp wajib diisi untuk mengonfirmasi pesanan.', ok: false }
  // }
  const profileWhatsApp = validWhatsApp(user.whatsapp) ? user.whatsapp : ''
  if (!profileWhatsApp && !validWhatsApp(guestWhatsApp)) {
    return { error: `Nomor WhatsApp wajib diisi. ${WHATSAPP_ERROR}`, ok: false }
  }
  if ((await hitRateLimit('order', { limit: 10, windowMs: 10 * 60 * 1000 })).limited) {
    return { error: RATE_LIMIT_MESSAGE, ok: false }
  }

  const toResult = (order) => ({
    ok: true,
    order: {
      buyerName: order.buyerName,
      buyerWhatsApp: order.buyerWhatsApp,
      code: order.orderCode,
      productName: order.productName,
      quantity: order.quantity,
      sellerName: order.sellerName,
      sellerWhatsApp: order.sellerWhatsApp,
      total: order.total,
    },
  })

  try {
    const payload = await getPayloadClient()
    // Cegah pesanan ganda saat tombol ditekan dua kali. Dibatasi ke pesanan milik pembeli ini.
    const existing = await payload.find({
      collection: 'orders',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: {
        and: [{ checkoutKey: { equals: checkoutKey } }, { buyer: { equals: user.id } }],
      },
    })
    if (existing.docs[0]) return toResult(existing.docs[0])

    // Snapshot harga, nama penjual, dll. diisi otomatis oleh hook di koleksi Orders.
    const order = await payload.create({
      collection: 'orders',
      data: {
        checkoutKey,
        guestWhatsApp: profileWhatsApp ? undefined : guestWhatsApp,
        product: productId,
        quantity,
      },
      overrideAccess: false,
      user,
    })
    return toResult(order)
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Pesanan tidak dapat dibuat.',
      ok: false,
    }
  }
}

export async function trackGuestOrderAction(_previous, formData) {
  const orderCode = cleanText(formData.get('orderCode'), 30).toUpperCase()
  // const buyerWhatsApp = cleanText(formData.get('buyerWhatsApp'), 20)
  const buyerWhatsApp = cleanWhatsApp(cleanText(formData.get('buyerWhatsApp'), 20))
  const buyerVerification = buyerWhatsApp.replace(/\D/g, '')
  if (!/^DNC-[A-F0-9]{8}$/.test(orderCode) || !validWhatsApp(buyerWhatsApp)) {
    // return { error: 'Masukkan kode pesanan dan nomor WhatsApp yang valid.', ok: false }
    return { error: `Masukkan kode pesanan yang valid. ${WHATSAPP_ERROR}`, ok: false }
  }
  // Cegah tebak-tebakan kode pesanan + nomor WhatsApp
  if ((await hitRateLimit('track', { limit: 10, windowMs: 10 * 60 * 1000 })).limited) {
    return { error: RATE_LIMIT_MESSAGE, ok: false }
  }

  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'orders',
      context: { guestOrderLookup: { buyerVerification, orderCode } },
      depth: 0,
      limit: 1,
      overrideAccess: false,
      where: { orderCode: { equals: orderCode } },
    })
    const order = result.docs[0]
    if (!order) return { error: 'Pesanan tidak ditemukan atau data verifikasi salah.', ok: false }
    return {
      ok: true,
      order: {
        buyerName: order.buyerName,
        buyerWhatsApp: order.buyerWhatsApp,
        code: order.orderCode,
        createdAt: order.createdAt,
        processingStatus: order.processingStatus,
        productName: order.productName,
        quantity: order.quantity,
        sellerName: order.sellerName,
        sellerWhatsApp: order.sellerWhatsApp,
        status: order.status,
        total: order.total,
      },
    }
  } catch {
    return { error: 'Pesanan tidak ditemukan atau data verifikasi salah.', ok: false }
  }
}

const VISIT_COOKIE_PREFIX = 'dnc-visit-'

/** Menghitung klik detail produk (maksimal satu kali per produk per perangkat setiap jam). */
export async function trackProductClickAction(productId) {
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(productId)) return
  try {
    const cookieStore = await cookies()
    const key = `${VISIT_COOKIE_PREFIX}${productId}`
    if (cookieStore.get(key)) return
    const payload = await getPayloadClient()
    // Update atomik di SQL: tidak ada race condition dan tidak memicu revalidate.
    await bumpClickCount(payload, productId)
    cookieStore.set(key, '1', { httpOnly: true, maxAge: 60 * 60, path: '/', sameSite: 'lax' })
  } catch {
    // Pelacakan klik tidak boleh mengganggu pengalaman pembeli.
  }
}

export async function loadReviewsAction(productId) {
  const user = await appAuth.currentUser()
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'reviews',
    depth: 0,
    limit: 20,
    overrideAccess: true,
    sort: '-createdAt',
    where: { product: { equals: productId } },
  })
  let canReview = false
  if (user) {
    const [completed, mine] = await Promise.all([
      payload.count({
        collection: 'orders',
        overrideAccess: true,
        where: {
          and: [
            { buyer: { equals: user.id } },
            { product: { equals: productId } },
            { status: { equals: 'valid' } },
            { processingStatus: { equals: 'completed' } },
          ],
        },
      }),
      payload.count({
        collection: 'reviews',
        overrideAccess: true,
        where: { and: [{ buyer: { equals: user.id } }, { product: { equals: productId } }] },
      }),
    ])
    canReview = completed.totalDocs > 0 && mine.totalDocs === 0
  }
  return {
    canReview,
    loggedIn: Boolean(user),
    reviews: result.docs.map((review) => ({
      buyerName: review.buyerName ?? 'Pembeli',
      comment: review.comment ?? '',
      createdAt: review.createdAt,
      id: review.id,
      rating: review.rating,
      sellerReply: review.sellerReply ?? '',
    })),
  }
}

export async function submitReviewAction(productId, rating, comment) {
  const user = await appAuth.currentUser()
  if (!user) return { error: 'Masuk terlebih dahulu untuk memberi ulasan.', ok: false }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Pilih rating 1 sampai 5 bintang.', ok: false }
  }
  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'reviews',
      data: { comment: comment.trim().slice(0, 400), product: productId, rating },
      overrideAccess: false,
      user,
    })
    return { message: 'Terima kasih! Ulasanmu sudah tersimpan.', ok: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Ulasan tidak dapat disimpan.',
      ok: false,
    }
  }
}

export async function getFavoriteIdsAction() {
  const user = await appAuth.currentUser()
  if (!user) return []
  try {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'favorites',
      depth: 0,
      limit: 200,
      overrideAccess: false,
      user,
    })
    return result.docs.map((favorite) =>
      typeof favorite.product === 'object' ? favorite.product.id : favorite.product,
    )
  } catch {
    return []
  }
}