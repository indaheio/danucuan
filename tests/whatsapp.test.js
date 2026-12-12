import assert from 'node:assert/strict'
import { test } from 'node:test'

import { cleanWhatsApp, isValidWhatsApp, whatsappNumber } from '../src/lib/whatsapp.js'

test('cleanWhatsApp membuang spasi dan tanda hubung', () => {
  assert.equal(cleanWhatsApp('0812-3456 7890'), '081234567890')
  assert.equal(cleanWhatsApp(null), '')
})

test('isValidWhatsApp menerima angka 10-13 digit', () => {
  assert.equal(isValidWhatsApp('081234567890'), true)
  assert.equal(isValidWhatsApp('0812-3456-7890'), true)
  assert.equal(isValidWhatsApp('0812345678'), true) // 10 digit
  assert.equal(isValidWhatsApp('0812345678901'), true) // 13 digit
})

test('isValidWhatsApp menolak nomor terlalu pendek, terlalu panjang, atau bukan angka', () => {
  assert.equal(isValidWhatsApp('081234567'), false) // 9 digit
  assert.equal(isValidWhatsApp('08123456789012'), false) // 14 digit
  assert.equal(isValidWhatsApp('0812abc78901'), false)
  assert.equal(isValidWhatsApp(''), false)
  assert.equal(isValidWhatsApp(undefined), false)
})

test('whatsappNumber mengubah nomor lokal ke format internasional 62', () => {
  assert.equal(whatsappNumber('0812-3456-7890'), '6281234567890')
  assert.equal(whatsappNumber('81234567890'), '6281234567890')
  assert.equal(whatsappNumber('+62 812 3456 7890'), '6281234567890')
})
