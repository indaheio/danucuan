'use client'

import { useMemo, useState } from 'react'
import { Button, SelectField } from '@/components/ui'
import { formatRupiah } from '@/lib/marketplace-shared'
import {
  processingClasses,
  processingLabels,
  validationClasses,
  validationLabels,
} from '@/lib/order-status'

export function OrdersClient({ orders }) {
  const [status, setStatus] = useState('all')
  const filtered = useMemo(
    () => orders.filter((order) => status === 'all' || order.status === status),
    [orders, status],
  )

  return (
    <>
      <div className="mb-8 max-w-sm">
        <SelectField
          label="Filter status"
          onChange={(event) => setStatus(event.target.value)}
          value={status}
        >
          <option value="all">Semua status</option>
          <option value="pending">Menunggu Konfirmasi</option>
          <option value="valid">Valid</option>
          <option value="invalid">Tidak Valid</option>
        </SelectField>
      </div>
      {filtered.length ? (
        <div className="grid gap-4">
          {filtered.map((order) => (
            <article
              className="grid gap-5 rounded-3xl border-2 border-danu-green bg-white p-5 shadow-danu md:grid-cols-[1fr_auto] md:items-center"
              key={order.id}
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-bold text-lg">{order.productName}</p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${validationClasses[order.status]}`}
                  >
                    {validationLabels[order.status]}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${processingClasses[order.processingStatus]}`}
                  >
                    {processingLabels[order.processingStatus]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-danu-muted">
                  Kode {order.code} ·{' '}
                  {new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(
                    new Date(order.createdAt),
                  )}
                </p>
                <p className="mt-1 text-sm text-danu-muted">
                  {order.quantity} produk · {formatRupiah(order.total)}
                </p>
              </div>
              <Button href={`/pesanan/${order.id}`} tone="secondary">
                Lihat Detail
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border-2 border-dashed border-danu-green bg-white px-6 py-16 text-center">
          <h2 className="font-bold text-2xl">Belum ada pesanan</h2>
          <p className="mt-2 text-sm text-danu-muted">
            Pesanan yang kamu buat akan muncul di sini.
          </p>
          <Button className="mt-6" href="/produk">
            Cari Produk
          </Button>
        </div>
      )}
    </>
  )
}
