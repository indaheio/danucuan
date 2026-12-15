'use server'

import { getPayloadClient } from '@/lib/payload'
import { RATE_LIMIT_MESSAGE, hitRateLimit } from '@/lib/rate-limit'
import { sellerAuth } from '@/lib/seller-auth'
import { revalidatePath } from 'next/cache'
import { WHATSAPP_ERROR, cleanWhatsApp, isValidWhatsApp } from '@/lib/whatsapp'

const facultyValues = [
  'desain-seni-kreatif',
  'ekonomi-bisnis',
  'ilmu-komputer',
  'ilmu-komunikasi',
  'teknik',
]
const categoryValues = ['makanan', 'minuman', 'camilan', 'dessert']
const statusValues = ['available', 'preorder', 'sold-out']
const processingValues = ['waiting', 'processing', 'completed', 'cancelled']

const cleanText = (value, maxLength) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
const isOneOf = (value, values) => values.includes(value)
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
// const validWhatsApp = (value) => /^[0-9+ -]{8,20}$/.test(value)
const slugify = (value) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export async function sellerLoginAction(_previous, formData) {
  const email = cleanText(formData.get('email'), 120).toLowerCase()
  const password = cleanText(formData.get('password'), 120)
  if (!validEmail(email) || password.length < 8) {
    return { error: 'Masukkan email dan kata sandi yang valid.', ok: false }
  }
  if ((await hitRateLimit('seller-login', { limit: 20, windowMs: 10 * 60 * 1000 })).limited) {
    return { error: RATE_LIMIT_MESSAGE, ok: false }
  }
  try {
    await sellerAuth.login(email, password)
    return { message: 'Berhasil masuk ke portal penjual.', ok: true }
  } catch {
    return { error: 'Email atau kata sandi tidak sesuai.', ok: false }
  }
}

export async function sellerRegisterAction(_previous, formData) {
  const storeName = cleanText(formData.get('storeName'), 80)
  const email = cleanText(formData.get('email'), 120).toLowerCase()
  const password = cleanText(formData.get('password'), 120)
  const whatsapp = cleanWhatsApp(cleanText(formData.get('whatsapp'), 20))
  const faculty = cleanText(formData.get('faculty'), 40)
  const description = cleanText(formData.get('description'), 300)
  if (
    storeName.length < 2 ||
    !validEmail(email) ||
    password.length < 8 ||
    !isOneOf(faculty, facultyValues)
  ) {
    return { error: 'Lengkapi seluruh data toko dengan benar.', ok: false }
  }
  if (!isValidWhatsApp(whatsapp)) {
    return { error: WHATSAPP_ERROR, ok: false }
  }
  if ((await hitRateLimit('seller-register', { limit: 5, windowMs: 60 * 60 * 1000 })).limited) {
    return { error: RATE_LIMIT_MESSAGE, ok: false }
  }
  try {
    await sellerAuth.register({
      description,
      email,
      faculty,
      password,
      storeName,
      whatsapp,
    })
    return { message: 'Akun penjual berhasil dibuat. Silakan masuk dengan akun barumu.', ok: true }
  } catch (error) {
    // Error asli dicatat di log server supaya penyebabnya bisa dilacak.
    console.error('[sellerRegisterAction]', error)
    const detail = error instanceof Error ? error.message : ''
    if (/email/i.test(detail)) {
      return { error: 'Email ini sudah terdaftar. Coba masuk, atau pakai email lain.', ok: false }
    }
    return {
      error: 'Akun tidak dapat dibuat. Coba lagi, atau hubungi admin jika terus gagal.',
      ok: false,
    }
  }
}

export async function updateSellerProfileAction(_previous, formData) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }

  const storeName = cleanText(formData.get('storeName'), 80)
  const whatsapp = cleanWhatsApp(cleanText(formData.get('whatsapp'), 20))
  const description = cleanText(formData.get('description'), 300)
  if (storeName.length < 2) return { error: 'Nama toko minimal 2 karakter.', ok: false }
  if (whatsapp && !isValidWhatsApp(whatsapp)) return { error: WHATSAPP_ERROR, ok: false }
  // Nomor yang sudah tersimpan tidak boleh dikosongkan, agar pesanan tetap bisa dikonfirmasi.
  if (!whatsapp && user.whatsapp) {
    return { error: 'Nomor WhatsApp tidak boleh dikosongkan.', ok: false }
  }

  try {
    const payload = await getPayloadClient()
    const data = { description, storeName, ...(whatsapp ? { whatsapp } : {}) }
    await payload.update({
      collection: 'seller-accounts',
      data,
      id: user.id,
      overrideAccess: false,
      user,
    })

    // Profil toko publik (koleksi `sellers`) ikut disinkronkan.
    const sellers = await payload.find({
      collection: 'sellers',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      user,
      where: { owner: { equals: user.id } },
    })
    if (sellers.docs[0]) {
      await payload.update({
        collection: 'sellers',
        data: { description, name: storeName, ...(whatsapp ? { whatsapp } : {}) },
        id: sellers.docs[0].id,
        overrideAccess: false,
        user,
      })
    }

    revalidatePath('/penjual', 'layout')
    return { message: 'Profil toko tersimpan.', ok: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Profil toko tidak dapat disimpan.',
      ok: false,
    }
  }
}

export async function sellerLogoutAction() {
  await sellerAuth.logout()
  return { message: 'Berhasil keluar.', ok: true }
}

/** Hapus foto dari Media (dan Vercel Blob) agar tidak menjadi file yatim. Kegagalan diabaikan. */
async function deleteMedia(ids, user) {
  if (!ids.length) return
  const payload = await getPayloadClient()
  await Promise.allSettled(
    ids.map((id) => payload.delete({ collection: 'media', id, overrideAccess: false, user })),
  )
}

async function uploadImages(formData, user) {
  const files = formData
    .getAll('images')
    .filter((value) => value instanceof File && value.size > 0)
    .slice(0, 4)
  const payload = await getPayloadClient()
  const imageIds = []

  try {
    for (const file of files) {
      if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) {
        throw new Error('Foto harus berupa gambar dengan ukuran maksimal 4 MB.')
      }
      const buffer = Buffer.from(await file.arrayBuffer())
      const payloadFile = {
        data: buffer,
        mimetype: file.type,
        name: file.name,
        size: file.size,
      }
      const media = await payload.create({
        collection: 'media',
        data: { alt: cleanText(formData.get('name'), 80) || 'Foto produk Danucuan' },
        file: payloadFile,
        overrideAccess: false,
        user,
      })
      imageIds.push(media.id)
    }
  } catch (error) {
    // Jika satu foto gagal, foto yang sudah terunggah sebelumnya ikut dibersihkan.
    await deleteMedia(imageIds, user)
    throw error
  }
  return imageIds
}

function productInput(formData) {
  const name = cleanText(formData.get('name'), 80)
  const description = cleanText(formData.get('description'), 600)
  const price = Number(formData.get('price'))
  const stock = Number(formData.get('stock'))
  const category = cleanText(formData.get('category'), 30)
  const status = cleanText(formData.get('status'), 30)
  const preorderNote = cleanText(formData.get('preorderNote'), 100)
  const preorderOpen = formData.get('preorderOpen') === 'on'
  const deadlineRaw = cleanText(formData.get('preorderDeadline'), 25)
  let preorderDeadline = null
  if (deadlineRaw) {
    // Input tanggal (YYYY-MM-DD) dianggap berakhir pukul 23:59 WIB; datetime-local juga diterima.
    let parsed = null
    if (/^\d{4}-\d{2}-\d{2}$/.test(deadlineRaw)) {
      parsed = new Date(`${deadlineRaw}T23:59:00+07:00`)
    } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(deadlineRaw)) {
      parsed = new Date(`${deadlineRaw}:00+07:00`)
    }
    if (!parsed || Number.isNaN(parsed.getTime()))
      throw new Error('Format batas waktu PO tidak valid.')
    preorderDeadline = parsed.toISOString()
  }
  if (
    status === 'preorder' &&
    preorderOpen &&
    preorderDeadline &&
    new Date(preorderDeadline).getTime() < Date.now()
  ) {
    throw new Error('Batas waktu PO sudah lewat. Pilih waktu yang akan datang atau tutup PO.')
  }
  if (
    name.length < 2 ||
    description.length < 10 ||
    !Number.isInteger(price) ||
    price < 1000 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    !isOneOf(category, categoryValues) ||
    !isOneOf(status, statusValues)
  ) {
    throw new Error('Periksa nama, deskripsi, harga, stok, kategori, dan ketersediaan.')
  }
  return {
    category,
    description,
    name,
    preorderDeadline,
    preorderNote,
    preorderOpen,
    price,
    status,
    stock,
  }
}

export async function createSellerProductAction(_previous, formData) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }
  let images = []
  try {
    const input = productInput(formData)
    images = await uploadImages(formData, user)
    if (!images.length) return { error: 'Unggah minimal satu foto produk.', ok: false }
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'products',
      data: {
        ...input,
        faculty: user.faculty,
        images,
        isActive: formData.get('isActive') === 'on',
        // `seller` dan `faculty` diisi oleh hook enforceSellerOwnership; soldCount dikunci (admin saja).
        slug: `${slugify(input.name) || 'produk'}-${user.id.slice(0, 6)}`,
      },
      draft: false,
      overrideAccess: false,
      user,
    })
    return { message: 'Produk berhasil ditambahkan.', ok: true }
  } catch (error) {
    // Produk gagal dibuat: hapus foto yang sudah terlanjur diunggah.
    await deleteMedia(images, user)
    return {
      error: error instanceof Error ? error.message : 'Produk tidak dapat disimpan.',
      ok: false,
    }
  }
}

export async function updateSellerProductAction(productId, _previous, formData) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }
  let uploaded = []
  try {
    const input = productInput(formData)
    const payload = await getPayloadClient()
    const existing = await payload.findByID({
      collection: 'products',
      depth: 0,
      id: productId,
      overrideAccess: false,
      user,
    })
    uploaded = await uploadImages(formData, user)
    const existingImages = (existing.images ?? []).map((image) =>
      typeof image === 'object' ? image.id : image,
    )
    const combined = [...existingImages, ...uploaded]
    const nextImages = uploaded.length ? combined.slice(-4) : existingImages
    await payload.update({
      collection: 'products',
      data: {
        ...input,
        images: nextImages,
        isActive: formData.get('isActive') === 'on',
      },
      id: productId,
      overrideAccess: false,
      user,
    })
    // Foto lama yang tergeser keluar dari batas 4 foto dihapus agar tidak jadi file yatim.
    await deleteMedia(
      combined.filter((id) => !nextImages.includes(id)),
      user,
    )
    return { message: 'Perubahan produk tersimpan.', ok: true }
  } catch (error) {
    // Update gagal: buang foto baru yang belum terpakai.
    await deleteMedia(uploaded, user)
    return {
      error: error instanceof Error ? error.message : 'Produk tidak dapat diperbarui.',
      ok: false,
    }
  }
}

export async function deleteSellerProductAction(productId) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }
  try {
    const payload = await getPayloadClient()
    await payload.delete({
      collection: 'products',
      id: productId,
      overrideAccess: false,
      user,
    })
    return { message: 'Produk berhasil dihapus.', ok: true }
  } catch {
    return { error: 'Produk tidak dapat dihapus. Pastikan produk ini milikmu.', ok: false }
  }
}

export async function updateSellerOrderAction(orderId, field, value) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }
  if (
    (field === 'status' && !isOneOf(value, ['valid', 'invalid'])) ||
    (field === 'processingStatus' && !isOneOf(value, processingValues))
  ) {
    return { error: 'Pembaruan status tidak valid.', ok: false }
  }
  try {
    const payload = await getPayloadClient()
    await payload.update({
      collection: 'orders',
      data: { [field]: value },
      id: orderId,
      overrideAccess: false,
      user,
    })
    return { message: 'Status pesanan diperbarui.', ok: true }
  } catch {
    return { error: 'Pesanan tidak dapat diperbarui.', ok: false }
  }
}

export async function replyToReviewAction(reviewId, reply) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }
  const text = cleanText(reply, 400)
  try {
    const payload = await getPayloadClient()
    await payload.update({
      collection: 'reviews',
      context: { skipRatingRefresh: true },
      data: { sellerReply: text },
      id: reviewId,
      overrideAccess: false,
      user,
    })
    revalidatePath('/penjual/ulasan')
    return { message: text ? 'Balasan tersimpan.' : 'Balasan dihapus.', ok: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Balasan tidak dapat disimpan.',
      ok: false,
    }
  }
}