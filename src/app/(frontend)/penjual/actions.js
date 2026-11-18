'use server'

import { getPayloadClient } from '@/lib/payload'
import { sellerAuth } from '@/lib/seller-auth'

const facultyValues = [
  'desain-seni-kreatif',
  'ekonomi-bisnis',
  'ilmu-komputer',
  'ilmu-komunikasi',
  'teknik',
]
const categoryValues = ['makanan', 'minuman', 'camilan', 'dessert']
const statusValues = ['available', 'preorder', 'sold-out']
const conditionValues = ['fresh', 'ready-to-eat', 'packaged']
const processingValues = ['waiting', 'processing', 'completed', 'cancelled']

const cleanText = (value, maxLength) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
const isOneOf = (value, values) => values.includes(value)
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const validWhatsApp = (value) => /^[0-9+ -]{8,20}$/.test(value)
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
  const whatsapp = cleanText(formData.get('whatsapp'), 20)
  const faculty = cleanText(formData.get('faculty'), 40)
  const description = cleanText(formData.get('description'), 300)
  if (
    storeName.length < 2 ||
    !validEmail(email) ||
    password.length < 8 ||
    !validWhatsApp(whatsapp) ||
    !isOneOf(faculty, facultyValues)
  ) {
    return { error: 'Lengkapi seluruh data toko dengan benar.', ok: false }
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
    return { message: 'Akun penjual berhasil dibuat.', ok: true }
  } catch {
    return { error: 'Akun tidak dapat dibuat. Email atau nama toko mungkin digunakan.', ok: false }
  }
}

export async function sellerLogoutAction() {
  await sellerAuth.logout()
  return { message: 'Berhasil keluar.', ok: true }
}

async function uploadImages(formData, user) {
  const files = formData
    .getAll('images')
    .filter((value) => value instanceof File && value.size > 0)
    .slice(0, 4)
  const payload = await getPayloadClient()
  const imageIds = []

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
  return imageIds
}

function productInput(formData) {
  const name = cleanText(formData.get('name'), 80)
  const description = cleanText(formData.get('description'), 600)
  const price = Number(formData.get('price'))
  const stock = Number(formData.get('stock'))
  const category = cleanText(formData.get('category'), 30)
  const status = cleanText(formData.get('status'), 30)
  const condition = cleanText(formData.get('condition'), 30)
  const preorderNote = cleanText(formData.get('preorderNote'), 100)
  const preorderOpen = formData.get('preorderOpen') === 'on'
  const deadlineRaw = cleanText(formData.get('preorderDeadline'), 25)
  let preorderDeadline = null
  if (deadlineRaw) {
    // Input datetime-local dibaca sebagai WIB (UTC+7).
    const parsed = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(deadlineRaw)
      ? new Date(`${deadlineRaw}:00+07:00`)
      : null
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
    !isOneOf(status, statusValues) ||
    !isOneOf(condition, conditionValues)
  ) {
    throw new Error('Periksa nama, deskripsi, harga, stok, kategori, kondisi, dan ketersediaan.')
  }
  return {
    category,
    condition,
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
  try {
    const input = productInput(formData)
    const images = await uploadImages(formData, user)
    if (!images.length) return { error: 'Unggah minimal satu foto produk.', ok: false }
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'products',
      data: {
        ...input,
        faculty: user.faculty,
        images,
        isActive: formData.get('isActive') === 'on',
        seller: '',
        slug: `${slugify(input.name)}-${user.id.slice(0, 6)}`,
        soldCount: 0,
      },
      draft: false,
      overrideAccess: false,
      user,
    })
    return { message: 'Produk berhasil ditambahkan.', ok: true }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Produk tidak dapat disimpan.',
      ok: false,
    }
  }
}

export async function updateSellerProductAction(productId, _previous, formData) {
  const user = await sellerAuth.currentUser()
  if (!user) return { error: 'Silakan masuk kembali.', ok: false }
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
    const uploaded = await uploadImages(formData, user)
    const existingImages = (existing.images ?? []).map((image) =>
      typeof image === 'object' ? image.id : image,
    )
    await payload.update({
      collection: 'products',
      data: {
        ...input,
        images: uploaded.length ? [...existingImages, ...uploaded].slice(-4) : existingImages,
        isActive: formData.get('isActive') === 'on',
      },
      id: productId,
      overrideAccess: false,
      user,
    })
    return { message: 'Perubahan produk tersimpan.', ok: true }
  } catch (error) {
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
