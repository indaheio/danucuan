'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { updateSellerProfileAction } from '@/app/(frontend)/penjual/actions'
import { Button, Field, StatusMessage, TextareaField } from '@/components/ui'
import { WHATSAPP_MAX_DIGITS, WHATSAPP_PATTERN } from '@/lib/whatsapp'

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
      key={[seller.storeName, seller.whatsapp, seller.description].join('|')}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field defaultValue={seller.email} disabled label="Email" readOnly />
        <Field defaultValue={seller.facultyLabel} disabled label="Fakultas" readOnly />
        <Field
          defaultValue={seller.storeName}
          label="Nama toko / organisasi"
          maxLength={80}
          name="storeName"
          required
        />
        <Field
          defaultValue={seller.whatsapp}
          inputMode="numeric"
          label="Nomor WhatsApp (10-13 digit)"
          maxLength={WHATSAPP_MAX_DIGITS}
          name="whatsapp"
          pattern={WHATSAPP_PATTERN}
          placeholder="08xxxxxxxxxx"
          required={Boolean(seller.whatsapp)}
          title="Nomor WhatsApp 10-13 digit angka"
        />
      </div>
      <TextareaField
        defaultValue={seller.description}
        label="Deskripsi singkat"
        maxLength={300}
        name="description"
        placeholder="Ceritakan organisasi atau danusanmu"
      />
      {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
      {state.ok && state.message && <StatusMessage tone="success">{state.message}</StatusMessage>}
      <Button className="w-full sm:w-auto sm:justify-self-start" disabled={pending} type="submit">
        {pending ? 'Menyimpan...' : 'Simpan Profil Toko'}
      </Button>
    </form>
  )
}