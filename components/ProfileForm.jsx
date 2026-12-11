'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfileAction } from '@/app/(frontend)/actions'
import { Button, Field, ProdiSelect, StatusMessage } from '@/components/ui'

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
      key={[user.name, user.prodi, user.whatsapp].join('|')}
    >
      <Field defaultValue={user.email} disabled label="Email" readOnly />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field defaultValue={user.name} label="Nama lengkap" name="name" required />
        <ProdiSelect defaultValue={user.prodi} />
        <Field
          defaultValue={user.whatsapp}
          inputMode="tel"
          label="Nomor WhatsApp"
          maxLength={13}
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