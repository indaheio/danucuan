'use client'

import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { loginAction, registerAction } from '@/app/(frontend)/actions'
import { FakulSelect } from '@/components/FakulSelect'
import { Button, Field, StatusMessage } from '@/components/ui'

const initialState = { ok: false }

export function AuthForm({ nextPath = '/' }) {
  const router = useRouter()
  const [mode, setMode] = useState('login')
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, initialState)
  const [registerState, registerFormAction, registerPending] = useActionState(
    registerAction,
    initialState,
  )
  const state = mode === 'login' ? loginState : registerState
  const pending = loginPending || registerPending

  // Login berhasil -> ke halaman tujuan.
  useEffect(() => {
    if (loginState.ok) {
      router.replace(nextPath)
      router.refresh()
    }
  }, [router, loginState.ok, nextPath])

  // Daftar berhasil -> pindah ke tab Masuk, pembeli login manual.
  useEffect(() => {
    if (registerState.ok) setMode('login')
  }, [registerState])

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
      <form
        action={mode === 'login' ? loginFormAction : registerFormAction}
        className="mt-7 grid gap-5"
      >
        {mode === 'register' && (
          <>
            <Field autoComplete="name" label="Nama lengkap" name="name" required />
            <FakulSelect defaultValue="" />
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
        <Button className="w-full" disabled={pending} type="submit">
          {pending ? 'Mohon tunggu...' : mode === 'login' ? 'Masuk' : 'Buat Akun'}
        </Button>
      </form>
    </div>
  )
}