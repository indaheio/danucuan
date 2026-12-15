'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { loginAction, registerAction } from '@/app/(frontend)/actions'
import { Button, Field, StatusMessage } from '@/components/ui'
import { FakulSelect } from '@/components/FakulSelect'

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

  // Login berhasil -> masuk ke halaman tujuan.
  useEffect(() => {
    if (loginState.ok) {
      router.replace(nextPath)
      router.refresh()
    }
  }, [nextPath, router, loginState.ok])

  // Daftar berhasil -> pindah ke tab Masuk, user login manual.
  useEffect(() => {
    if (registerState.ok) setMode('login')
  }, [registerState])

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
            <FakulSelect />
          </>
        )}
        <Field
          autoComplete="email"
          label="Email"
          name="email"
          placeholder="nama@email.com"
          required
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
        {mode === 'login' && registerState.ok && !loginState.error && (
          <StatusMessage tone="success">{registerState.message}</StatusMessage>
        )}
        {state.error && <StatusMessage tone="error">{state.error}</StatusMessage>}
        <Button className="w-full" disabled={loginPending || registerPending} type="submit">
          {loginPending || registerPending
            ? 'Mohon tunggu...'
            : mode === 'login'
              ? 'Masuk ke Danucuan'
              : 'Buat Akun Pembeli'}
        </Button>
      </form>
    </div>
  )
}