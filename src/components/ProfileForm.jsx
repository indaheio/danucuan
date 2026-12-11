'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfileAction } from '@/app/(frontend)/actions'
import { fakulSelect } from '@/components/FakulSelect'
import { Button, Field, StatusMessage } from '@/components/ui'
import { WHATSAPP_MAX_DIGITS, WHATSAPP_PATTERN } from '@/lib/whatsapp'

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
        <FakulSelect defaultValue={user.prodi} />
        <Field
          defaultValue={user.whatsapp}
          inputMode="numeric"
          label="Nomor WhatsApp (10-13 digit)"
          maxLength={WHATSAPP_MAX_DIGITS}
          name="whatsapp"
          pattern={WHATSAPP_PATTERN}
          placeholder="08xxxxxxxxxx"
          title="Nomor WhatsApp 10-13 digit angka"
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