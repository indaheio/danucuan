export function whatsappNumber(value) {
  const digits = String(value ?? '').replace(/\D/g, '')
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('8')) return `62${digits}`
  return digits
}

export function buyerToSellerMessage(order) {
  return encodeURIComponent(
    `Halo ${order.sellerName}, saya ${order.buyerName} (${order.buyerWhatsApp}) ingin mengonfirmasi pesanan ${order.code}. Produk: ${order.productName}. Jumlah: ${order.quantity}. Total: ${order.totalLabel}.`,
  )
}

export function sellerToBuyerMessage(order) {
  return encodeURIComponent(
    `Halo ${order.buyerName} (${order.buyerWhatsApp}), saya dari ${order.sellerName}. Detail pesanan ${order.code}: ${order.quantity}x ${order.productName}, total ${order.totalLabel}. Status validasi: ${order.validationLabel}. Status proses: ${order.processingLabel}.`,
  )
}
