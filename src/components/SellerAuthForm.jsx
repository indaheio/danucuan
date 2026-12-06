'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sellerLoginAction, sellerRegisterAction } from '@/app/(frontend)/penjual/actions'
import { Button, Field, SelectField, StatusMessage, TextareaField } from '@/components/ui'
import { CAMPUS_EMAIL_PATTERN } from '@/lib/campus-email'
import { facultyLabels } from '@/lib/marketplace-shared'

const initialState = { ok: false }

export function SellerAuthForm() {
  const router = useRouter()
  const [mode, setMode] = useState('login')
  const [loginState, loginAction, loginPending] = useActionState(sellerLoginAction, initialState)
  const [registerState, registerAction, registerPending] = useActionState(
    sellerRegisterAction,
    initialState,
  )
  const state = mode === 'login' ? loginState : registerState

  useEffect(() => {
    if (state.ok) {
      router.replace('/penjual/dashboard')
      router.refresh()
    }
  }, [router, state.ok])

  return (
    <div className="rounded-[2rem] border-3 border-danu-orange bg-white p-6 shadow-danu-lg md:p-9">
      <div className="grid grid-cols-2 rounded-full border-2 border-danu-green bg-white p-1">
        <Button
          className={`w-full ${mode === 'login' ? '' : 'bg-transparent text-danu-ink hover:bg-danu-light-green'}`}
          onClick={() => setMode('login')}
          tone={mode === 'login' ? 'primary' : 'ghost'}
          type="button"
        >
          Masuk
        </Button>
        <Button
          className={`w-full ${mode === 'register' ? '' : 'bg-transparent text-danu-ink hover:bg-danu-light-green'}`}
          onClick={() => setMode('register')}
          tone={mode === 'register' ? 'primary' : 'ghost'}
          type="button"
        >
          Daftar
        </Button>
      </div>
      <form action={mode === 'login' ? loginAction : registerAction} className="mt-7 grid gap-5">
        {mode === 'register' && (
          <>
            <Field label="Nama toko / organisasi" name="storeName" required />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField label="Fakultas" name="faculty" required>
                {Object.entries(facultyLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </SelectField>
              <Field label="WhatsApp" name="whatsapp" placeholder="08xxxxxxxxxx" required />
            </div>
            <TextareaField
              label="Deskripsi singkat"
              maxLength={300}
              name="description"
              placeholder="Ceritakan organisasi atau danusanmu"
            />
          </>
        )}
        <Field
          autoComplete="email"
          label="Email UMB"
          name="email"
          pattern={CAMPUS_EMAIL_PATTERN}
          placeholder="nama@student.mercubuana.ac.id"
          required
          title="Gunakan email @mercubuana.ac.id atau @student.mercubuana.ac.id"
          type="email"
        />
        <Field
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          label="Kata sandi"
          minLength={8}
          name="password"
          placeholder="Minimal 8 karakter"
          required
          type="password"
        />
        {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
        <Button className="w-full" disabled={loginPending || registerPending} type="submit">
          {loginPending || registerPending
            ? 'Mohon tunggu...'
            : mode === 'login'
              ? 'Masuk ke Portal Penjual'
              : 'Buat Akun Penjual'}
        </Button>
      </form>
    </div>
  )
}