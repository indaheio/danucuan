'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { updateSellerProfileAction } from '@/app/(frontend)/penjual/actions'
import { Button, Field, StatusMessage, TextareaField } from '@/components/ui'
import { facultyLabels } from '@/lib/marketplace-shared'

export function SellerProfileForm({ seller }) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(updateSellerProfileAction, { ok: false })

  useEffect(() => {
    if (state.ok) router.refresh()
  }, [router, state])

  return (
    <form
      action={formAction}
      className="grid gap-5"
      key={[seller.storeName, seller.description, seller.whatsapp].join('|')}
    >
      <Field defaultValue={seller.email} disabled label="Email" readOnly />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          defaultValue={seller.storeName}
          label="Nama toko / organisasi"
          maxLength={80}
          name="storeName"
          required
        />
        <Field
          disabled
          label="Fakultas"
          readOnly
          value={facultyLabels[seller.faculty] ?? seller.faculty}
        />
      </div>
      <Field
        defaultValue={seller.whatsapp}
        inputMode="tel"
        label="Nomor WhatsApp (opsional)"
        maxLength={13}
        name="whatsapp"
        placeholder="08XX"
      />
      <TextareaField
        defaultValue={seller.description}
        label="Deskripsi singkat"
        maxLength={300}
        name="description"
        placeholder="Ceritakan organisasi atau danusanmu"
      />
      <p className="rounded-2xl bg-danu-cream px-4 py-3 text-xs leading-5 text-danu-muted">
        Nomor WhatsApp dipakai pembeli untuk mengonfirmasi pesanan. Tanpa nomor, pembeli tidak
        punya tombol chat ke tokomu.
      </p>
      {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
      {state.ok && state.message && <StatusMessage tone="success">{state.message}</StatusMessage>}
      <Button className="w-full sm:w-auto sm:justify-self-start" disabled={pending} type="submit">
        {pending ? 'Menyimpan...' : 'Simpan Profil Toko'}
      </Button>
    </form>
  )
}
