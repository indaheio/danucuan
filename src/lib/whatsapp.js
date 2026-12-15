export const WHATSAPP_MIN_DIGITS = 10
export const WHATSAPP_MAX_DIGITS = 13
export const WHATSAPP_PATTERN = `[0-9]{${WHATSAPP_MIN_DIGITS},${WHATSAPP_MAX_DIGITS}}`
export const WHATSAPP_ERROR = `Nomor WhatsApp harus ${WHATSAPP_MIN_DIGITS}-${WHATSAPP_MAX_DIGITS} digit angka.`

/** Buang spasi dan tanda hubung, contoh "0812-3456 7890" -> "081234567890". */
export const cleanWhatsApp = (value) => String(value ?? '').replace(/[\s-]/g, '')

/** Nomor WhatsApp valid jika hanya berisi angka dengan panjang 10-13 digit. */
export const isValidWhatsApp = (value) => {
  const digits = cleanWhatsApp(value)
  return (
    /^[0-9]+$/.test(digits) &&
    digits.length >= WHATSAPP_MIN_DIGITS &&
    digits.length <= WHATSAPP_MAX_DIGITS
  )
}

export function whatsappNumber(value) {
  const digits = value.replace(/\D/g, '')
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('8')) return `62${digits}`
  return digits
}

export function buyerToSellerMessage(order) {
  return encodeURIComponent(
    `Halo ${order.sellerName}, saya ${order.buyerName} (${order.buyerWhatsApp}) ingin mengonfirmasi pesanan ${order.code}. Produk: ${order.productName}. Jumlah: ${order.quantity}. Total: ${order.totalLabel}.`,
  )
}

export function trackingToSellerMessage(order) {
  return encodeURIComponent(
    `Halo ${order.sellerName}, saya ingin menanyakan pesanan ${order.code}. Produk: ${order.productName}. Jumlah: ${order.quantity}. Total: ${order.totalLabel}.`,
  )
}

export function sellerToBuyerMessage(order) {
  return encodeURIComponent(
    `Halo ${order.buyerName} (${order.buyerWhatsApp}), saya dari ${order.sellerName}. Detail pesanan ${order.code}: ${order.quantity}x ${order.productName}, total ${order.totalLabel}. Status validasi: ${order.validationLabel}. Status proses: ${order.processingLabel}.`,
  )
}