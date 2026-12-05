'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateSellerOrderAction } from '@/app/(frontend)/penjual/actions'
import { SearchIcon } from '@/components/Icons'
import { Button, Field, SelectField, StatusMessage } from '@/components/ui'
import { formatRupiah } from '@/lib/marketplace-shared'
import { processingLabels, validationLabels } from '@/lib/order-status'

const nextProcessingOptions = {
  cancelled: ['cancelled'],
  completed: ['completed'],
  processing: ['processing', 'completed', 'cancelled'],
  waiting: ['waiting', 'processing', 'cancelled'],
}

export function OrderStatusControls({ compact = false, order }) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  const update = (field, value) => {
    startTransition(async () => {
      const result = await updateSellerOrderAction(order.id, field, value)
      setMessage(result.message ?? '')
      setError(result.error ?? '')
      if (result.ok) router.refresh()
    })
  }

  return (
    <div className="grid gap-3">
      {!compact && (
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-danu-light-green px-3 py-1">
            Validasi: {validationLabels[order.status]}
          </span>
          <span className="rounded-full bg-danu-cream px-3 py-1">
            Proses: {processingLabels[order.processingStatus]}
          </span>
        </div>
      )}
      {order.status === 'pending' && (
        <div className="flex flex-wrap gap-2">
          <Button disabled={pending} onClick={() => update('status', 'valid')}>
            Terima Pesanan
          </Button>
          <Button disabled={pending} onClick={() => update('status', 'invalid')} tone="secondary">
            Tolak
          </Button>
        </div>
      )}
      {order.status === 'valid' && (
        <SelectField
          defaultValue={order.processingStatus}
          disabled={
            pending ||
            order.processingStatus === 'completed' ||
            order.processingStatus === 'cancelled'
          }
          label="Status pengerjaan"
          onChange={(event) => update('processingStatus', event.target.value)}
        >
          {nextProcessingOptions[order.processingStatus].map((value) => (
            <option key={value} value={value}>
              {processingLabels[value]}
            </option>
          ))}
        </SelectField>
      )}
      {!compact && message && <StatusMessage tone="success">{message}</StatusMessage>}
      {!compact && error && <StatusMessage tone="error">{error}</StatusMessage>}
    </div>
  )
}

export function SellerOrdersManager({ orders }) {
  const [query, setQuery] = useState('')
  const [validation, setValidation] = useState('all')
  const [processing, setProcessing] = useState('all')
  const filtered = useMemo(
    () =>
      orders.filter(
        (order) =>
          (!query ||
            `${order.orderCode} ${order.buyerName} ${order.productName}`
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (validation === 'all' || order.status === validation) &&
          (processing === 'all' || order.processingStatus === processing),
      ),
    [orders, processing, query, validation],
  )

  return (
    <>
      <section className="rounded-[2rem] border-2 border-danu-green bg-white p-5 shadow-danu md:p-7">
        <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-4 top-[2.7rem] size-5 text-danu-muted" />
            <Field
              className="pl-12"
              label="Cari pesanan"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Kode, pembeli, atau produk"
              type="search"
              value={query}
            />
          </div>
          <SelectField label="Validasi" onChange={(event) => setValidation(event.target.value)}>
            <option value="all">Semua validasi</option>
            {Object.entries(validationLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField label="Pengerjaan" onChange={(event) => setProcessing(event.target.value)}>
            <option value="all">Semua proses</option>
            {Object.entries(processingLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>
      </section>
      <div className="mt-7 grid gap-5">
        {filtered.map((order) => (
          <article
            className="grid gap-5 rounded-3xl border-2 border-danu-orange bg-white p-5 shadow-danu lg:grid-cols-[1fr_auto] lg:items-center"
            key={order.id}
          >
            <div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-danu-yellow px-3 py-1">{order.orderCode}</span>
                <span className="rounded-full bg-danu-light-green px-3 py-1">
                  {validationLabels[order.status]}
                </span>
                <span className="rounded-full bg-danu-cream px-3 py-1">
                  {processingLabels[order.processingStatus]}
                </span>
              </div>
              <h2 className="mt-3 font-bold text-xl">{order.productName}</h2>
              <p className="mt-2 text-sm text-danu-muted">
                {order.buyerName} · {order.quantity} item · {formatRupiah(order.total)}
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <Button
                className="min-h-12"
                href={`/penjual/pesanan/${order.id}`}
                tone="secondary"
              >
                Lihat Detail
              </Button>
              <OrderStatusControls compact order={order} />
            </div>
          </article>
        ))}
        {!filtered.length && <StatusMessage>Belum ada pesanan yang cocok.</StatusMessage>}
      </div>
    </>
  )
}