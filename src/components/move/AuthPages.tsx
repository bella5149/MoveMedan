'use client'

import React, { useState } from 'react'
import { loginWithEmail, registerWithEmail, resendVerificationEmail } from './api'
import type { MoveUser, MoveView } from './types'

interface AuthPagesProps {
  mode: 'login' | 'register'
  onNavigate: (view: MoveView) => void
  onSuccessAuth: (user: MoveUser | null) => Promise<void> | void
}

const HIGHLIGHTS = [
  {
    title: 'Telusuri tujuh materi edukasi',
    desc: 'Dari memahami rute hingga etika naik bus.',
  },
  {
    title: 'Simpan progres perjalanan',
    desc: 'Lanjutkan materi dan tantangan kapan saja.',
  },
  {
    title: 'Kumpulkan Eco Points dan badge',
    desc: 'Dapatkan apresiasi dari proses belajar dan aksi nyata.',
  },
]

export function AuthPages({ mode, onNavigate, onSuccessAuth }: AuthPagesProps) {
  const isRegister = mode === 'register'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [infoMsg, setInfoMsg] = useState<string | null>(null)
  const [canResend, setCanResend] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg(null)
    setInfoMsg(null)
    setCanResend(false)

    if (isRegister && password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak sama.')
      return
    }

    setLoading(true)
    try {
      if (isRegister) {
        const res = await registerWithEmail(name.trim(), email.trim(), password)
        if (!res.ok) {
          setErrorMsg(res.data?.error || 'Pendaftaran gagal. Periksa kembali data kamu.')
          return
        }
        if (res.data?.needsVerification) {
          setInfoMsg(
            'Pendaftaran berhasil. Cek kotak masuk email kamu untuk verifikasi akun sebelum masuk.',
          )
          setCanResend(true)
          return
        }
        await onSuccessAuth(res.data?.user ?? null)
        onNavigate('learning')
      } else {
        const res = await loginWithEmail(email.trim(), password)
        if (!res.ok) {
          const msg = res.data?.error || 'Masuk gagal. Periksa email dan kata sandi.'
          setErrorMsg(msg)
          if (res.status === 403 || msg.toLowerCase().includes('verifikasi')) {
            setCanResend(true)
          }
          return
        }
        await onSuccessAuth(res.data?.user ?? null)
        onNavigate('learning')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setErrorMsg('Masukkan alamat surel terlebih dahulu untuk mengirim ulang verifikasi.')
      return
    }
    setResending(true)
    try {
      const res = await resendVerificationEmail(email.trim())
      if (res.ok) {
        setInfoMsg(
          res.data?.message ||
            'Jika email terdaftar dan belum terverifikasi, tautan verifikasi baru telah dikirim.',
        )
      } else {
        setErrorMsg(res.data?.error || 'Gagal mengirim ulang email verifikasi.')
      }
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="grid overflow-hidden rounded-3xl border border-[#e2e8df] bg-white lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-[#0f3d2e] p-8 text-white lg:col-span-6 lg:p-10">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-200">
              AKUN MOVEMEDAN
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
              {isRegister ? 'Perjalanan hijau dimulai di sini.' : 'Selamat datang kembali.'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/90">
              Satu akun untuk belajar, mencoba, dan melihat dampak perjalananmu di Medan.
            </p>

            <div className="mt-8 space-y-4">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/15 bg-white/5 p-4"
                >
                  <div className="text-sm font-bold text-white">{item.title}</div>
                  <div className="mt-0.5 text-xs text-emerald-100/85">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-white/15 pt-4 text-xs text-emerald-200/80">
            MoveMedan · Move Smarter, Make Medan Greener.
          </div>
        </div>

        <div className="p-8 lg:col-span-6 lg:p-10">
          <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
            {isRegister ? 'MULAI BELAJAR' : 'AKSES MATERI'}
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0f172a]">
            {isRegister ? 'Daftar akun' : 'Masuk ke MoveMedan'}
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            {isRegister
              ? 'Buat akun untuk membuka materi dan menyimpan pencapaianmu.'
              : 'Masuk untuk melanjutkan ke materi dan menyimpan progresmu.'}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {infoMsg}
            </div>
          )}

          {canResend && (
            <div className="mt-3">
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="rounded-lg border border-[#176b4d] px-3.5 py-1.5 text-xs font-bold text-[#176b4d] hover:bg-[#eef7f2] disabled:opacity-60"
              >
                {resending ? 'Mengirim...' : 'Kirim Ulang Email Verifikasi'}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-bold text-[#1e293b]">Nama lengkap</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Nabila Putri"
                  className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm text-[#0f172a] focus:border-[#176b4d] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#1e293b]">Alamat surel</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.id"
                className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm text-[#0f172a] focus:border-[#176b4d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1e293b]">Kata sandi</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? 'Buat kata sandi (min. 8 karakter)' : 'Masukkan kata sandi'}
                className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm text-[#0f172a] focus:border-[#176b4d] focus:outline-none"
              />
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs font-bold text-[#1e293b]">
                  Konfirmasi kata sandi
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm text-[#0f172a] focus:border-[#176b4d] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-bold text-white hover:bg-[#12563e] disabled:opacity-60"
            >
              <span>
                {loading
                  ? 'Memproses...'
                  : isRegister
                    ? 'Daftar dan mulai belajar'
                    : 'Masuk dan lanjutkan belajar'}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-[#475569]">
            {isRegister ? (
              <>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null)
                    setInfoMsg(null)
                    onNavigate('login')
                  }}
                  className="font-bold text-[#176b4d] hover:underline"
                >
                  Masuk
                </button>
              </>
            ) : (
              <>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null)
                    setInfoMsg(null)
                    onNavigate('register')
                  }}
                  className="font-bold text-[#176b4d] hover:underline"
                >
                  Daftar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
