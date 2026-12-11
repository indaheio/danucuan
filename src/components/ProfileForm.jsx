'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfileAction } from '@/app/(frontend)/actions'
import { Button, Field, fakulSelect, StatusMessage } from '@/components/ui'

export function ProfileForm({ user }) {
  const router = useRouter()
  const [state, formAction, pending] = useActionState(updateProfileAction, { ok: false })

  useEffect(() => {
    if (state.ok) router.refresh()
  }, [router, state])

  return (
    <form
      action={formAction}
      className="grid gap-5"
      key={[user.name, user.fakul, user.nim, user.whatsapp].join('|')}
    >
      <Field defaultValue={user.email} disabled label="Email" readOnly />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field defaultValue={user.name} label="Nama lengkap" name="name" required />
        <fakulSelect defaultValue={user.fakul} />
        <Field
          defaultValue={user.nim}
          inputMode="numeric"
          label="NIM"
          maxLength={14}
          name="nim"
          pattern="[0-9]{8,14}"
          placeholder="Contoh: 41524010001"
        />
        <Field
          defaultValue={user.whatsapp}
          inputMode="tel"
          label="Nomor WhatsApp"
          name="whatsapp"
          placeholder="08XX"
        />
      </div>
      {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
      {state.ok && state.message && <StatusMessage tone="success">{state.message}</StatusMessage>}
      <Button className="w-full sm:w-auto sm:justify-self-start" disabled={pending} type="submit">
        {pending ? 'Menyimpan...' : 'Simpan Profil'}
      </Button>
    </form>
  )
}