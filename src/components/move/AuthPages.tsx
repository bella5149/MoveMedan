'use client'

import React, { useState } from 'react'
import * as moveApi from './api'
import type { MoveUser, MoveView } from './types'

interface AuthPagesProps {
  mode: 'login' | 'register'
  onNavigate: (view: MoveView) => void
  onAuthSuccess?: (user: MoveUser) => Promise<void> | void
  onSuccessAuth?: (loggedInUser: MoveUser) => Promise<void> | void
}

const HIGHLIGHTS = [
  {
    title: 'Telusuri tujuh materi edukasi',
    desc: 'Dari memahami rute hingga etika naik bus.',
    icon: 'book' as const,
  },
  {
    title: 'Simpan progres perjalanan',
    desc: 'Lanjutkan materi dan tantangan kapan saja.',
    icon: 'route' as const,
  },
  {
    title: 'Kumpulkan Eco Points dan badge',
    desc: 'Dapatkan apresiasi dari proses belajar dan aksi nyata.',
    icon: 'award' as const,
  },
]

function HighlightIcon({ kind }: { kind: 'book' | 'route' | 'award' }) {
  if (kind === 'route') {
    return (
      <svg className="h-4 w-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    )
  }
  if (kind === 'award') {
    return (
      <svg className="h-4 w-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="8" r="5" />
        <path d="M8.5 12.5 7 21l5-3 5 3-1.5-8.5" />
      </svg>
    )
  }
  return (
    <svg className="h-4 w-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
      <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
    </svg>
  )
}

async function submitAuthRequest(
  isRegister: boolean,
  payload: { name: string; email: string; password: string },
): Promise<{ ok: boolean; user?: MoveUser; error?: string }> {
  const apiRecord = moveApi as unknown as Record<
    string,
    ((input: Record<string, unknown>) => Promise<{ ok?: boolean; data?: { user?: MoveUser; error?: string } }>) | undefined
  >

  const helperFn = isRegister
    ? apiRecord.registerUser ?? apiRecord.postRegister ?? apiRecord.register
    : apiRecord.loginUser ?? apiRecord.postLogin ?? apiRecord.login

  if (typeof helperFn === 'function') {
    const res = await helperFn(payload)
    if (res && typeof res.ok === 'boolean') {
      return {
        ok: res.ok,
        user: res.data?.user,
        error: res.data?.error,
      }
    }
  }

  const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login'
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  let body: { user?: MoveUser; error?: string; message?: string } = {}
  try {
    body = await response.json()
  } catch {
    body = {}
  }

  return {
    ok: response.ok,
    user: body.user,
    error: body.error || body.message,
  }
}

export function AuthPages({
  mode,
  onNavigate,
  onAuthSuccess,
  onSuccessAuth,
}: AuthPagesProps) {
  const isRegister = mode === 'register'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)

    if (!email.trim() || !password) {
      setErrorMsg('Alamat surel dan kata sandi wajib diisi.')
      return
    }

    if (isRegister) {
      if (password.length < 8) {
        setErrorMsg('Kata sandi minimal 8 karakter.')
        return
      }
      if (password !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok.')
        return
      }
    }

    setSubmitting(true)
    try {
      const res = await submitAuthRequest(isRegister, {
        name: name.trim() || 'Nabila Putri',
        email: email.trim(),
        password,
      })

      if (!res.ok) {
        setErrorMsg(
          res.error ||
            (isRegister ? 'Pendaftaran akun gagal.' : 'Masuk ke akun gagal.'),
        )
        return
      }

      const authedUser: MoveUser = res.user ?? {
        id: 'local-user',
        name: name.trim() || email.split('@')[0],
        email: email.trim(),
        points: 0,
      }

      if (onSuccessAuth) {
        await onSuccessAuth(authedUser)
      }
      if (onAuthSuccess) {
        await onAuthSuccess(authedUser)
      }
      onNavigate('learning')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <div className="grid overflow-hidden rounded-[32px] border border-[#e2e8df] bg-white lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-[#0f3d2e] p-7 text-white sm:p-10 lg:col-span-6">
          <div>
            <div className="text-[11px] font-extrabold tracking-widest text-emerald-200/80 uppercase">
              AKUN MOVEMEDAN
            </div>
            <h1 className="mt-3 text-3xl leading-tight font-extrabold sm:text-4xl">
              {isRegister ? 'Perjalanan hijau dimulai di sini.' : 'Selamat datang kembali.'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/85">
              Satu akun untuk belajar, mencoba, dan melihat dampak perjalananmu di Medan.
            </p>

            <div className="mt-7 space-y-3.5">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10">
                    <HighlightIcon kind={item.icon} />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white">{item.title}</div>
                    <div className="mt-0.5 text-xs text-emerald-100/80">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-4 text-xs text-emerald-100/75">
            Move Smarter, Make Medan Greener.
          </div>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
          <div className="text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
            {isRegister ? 'MULAI BELAJAR' : 'AKSES MATERI'}
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0f172a]">
            {isRegister ? 'Daftar akun' : 'Masuk ke MoveMedan'}
          </h2>
          <p className="mt-1 text-xs text-[#64748b]">
            {isRegister
              ? 'Buat akun untuk membuka materi dan menyimpan pencapaianmu.'
              : 'Masuk untuk melanjutkan ke materi dan menyimpan progresmu.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-bold text-[#334155]"
                >
                  Nama lengkap
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Nabila Putri"
                  className="mt-1.5 w-full rounded-xl border border-[#dce4dc] bg-[#fafcf9] px-3.5 py-2.5 text-xs font-medium text-[#0f172a] outline-none transition focus:border-[#176b4d] focus:bg-white"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold text-[#334155]"
              >
                Alamat surel
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.id"
                className="mt-1.5 w-full rounded-xl border border-[#dce4dc] bg-[#fafcf9] px-3.5 py-2.5 text-xs font-medium text-[#0f172a] outline-none transition focus:border-[#176b4d] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold text-[#334155]"
              >
                Kata sandi
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isRegister ? 'Buat kata sandi (min. 8 karakter)' : 'Masukkan kata sandi'
                }
                className="mt-1.5 w-full rounded-xl border border-[#dce4dc] bg-[#fafcf9] px-3.5 py-2.5 text-xs font-medium text-[#0f172a] outline-none transition focus:border-[#176b4d] focus:bg-white"
              />
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm"
                  className="block text-xs font-bold text-[#334155]"
                >
                  Konfirmasi kata sandi
                </label>
                <input
                  id="auth-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="mt-1.5 w-full rounded-xl border border-[#dce4dc] bg-[#fafcf9] px-3.5 py-2.5 text-xs font-medium text-[#0f172a] outline-none transition focus:border-[#176b4d] focus:bg-white"
                />
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b4d] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[#12563e] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Memproses...'
                  : isRegister
                    ? 'Daftar dan mulai belajar'
                    : 'Masuk dan lanjutkan belajar'}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-[#64748b]">
            {isRegister ? (
              <>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="font-extrabold text-[#176b4d] hover:underline"
                >
                  Masuk
                </button>
              </>
            ) : (
              <>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="font-extrabold text-[#176b4d] hover:underline"
                >
                  Daftar
                </button>
              </>
            )}
          </div>

          <p className="mt-4 text-center text-[11px] text-[#94a3b8]">
            Tampilan contoh tidak mengumpulkan data pribadi.
          </p>
        </div>
      </div>
    </div>
  )
}
