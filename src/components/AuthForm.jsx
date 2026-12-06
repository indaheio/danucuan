'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { loginAction, registerAction } from '@/app/(frontend)/actions'
import { Button, Field, StatusMessage } from '@/components/ui'
import { CAMPUS_EMAIL_PATTERN } from '@/lib/campus-email'

const initialState = { ok: false }

export function AuthForm({ nextPath }) {
  const router = useRouter()
  const [mode, setMode] = useState('login')
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, initialState)
  const [registerState, registerFormAction, registerPending] = useActionState(
    registerAction,
    initialState,
  )
  const state = mode === 'login' ? loginState : registerState

  useEffect(() => {
    if (state.ok) {
      router.replace(nextPath)
      router.refresh()
    }
  }, [nextPath, router, state.ok])

  return (
    <div className="rounded-[2rem] border-3 border-danu-orange bg-white p-6 shadow-danu-lg md:p-9">
      <div className="grid grid-cols-2 rounded-full border-2 border-danu-green bg-white p-1">
        <button
          className={`min-h-11 rounded-full font-semibold text-sm ${mode === 'login' ? 'bg-danu-green text-white' : ''}`}
          onClick={() => setMode('login')}
          type="button"
        >
          Masuk
        </button>
        <button
          className={`min-h-11 rounded-full font-semibold text-sm ${mode === 'register' ? 'bg-danu-green text-white' : ''}`}
          onClick={() => setMode('register')}
          type="button"
        >
          Daftar
        </button>
      </div>

      <form
        action={mode === 'login' ? loginFormAction : registerFormAction}
        className="mt-7 grid gap-5"
      >
        {mode === 'register' && (
          <>
            <Field
              autoComplete="name"
              label="Nama lengkap"
              name="name"
              placeholder="Nama kamu"
              required
            />
            <Field
              label="Program studi"
              maxLength={80}
              name="prodi"
              placeholder="Contoh: Teknik Informatika"
              required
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
        {mode === 'register' && (
          <div className="grid gap-2">
            <Field
              inputMode="numeric"
              label="NIM (opsional)"
              maxLength={14}
              name="nim"
              pattern="[0-9]{8,14}"
              placeholder="Contoh: 41524010001"
            />
            <p className="rounded-2xl bg-danu-cream px-4 py-3 text-xs leading-5 text-danu-muted">
              Pendaftaran hanya untuk email kampus <strong>@mercubuana.ac.id</strong> atau{' '}
              <strong>@student.mercubuana.ac.id</strong>.
            </p>
          </div>
        )}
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
              ? 'Masuk ke Danucuan'
              : 'Buat Akun Buyer'}
        </Button>
      </form>
    </div>
  )
}