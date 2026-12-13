'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'

type VerifyState = 'loading' | 'success' | 'error'

function VerifyEmailContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const [state, setState] = useState<VerifyState>('loading')
  const [message, setMessage] = useState('Memverifikasi tautan email kamu...')

  useEffect(() => {
    if (!token) {
      setState('error')
      setMessage('Token verifikasi tidak ditemukan pada tautan.')
      return
    }

    let cancelled = false

    async function verifyToken() {
      try {
        const res = await fetch(`/api/users/verify/${encodeURIComponent(token)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
        const data = await res.json().catch(() => ({}))

        if (cancelled) return

        if (res.ok) {
          setState('success')
          setMessage('Email kamu berhasil diverifikasi. Sekarang kamu sudah bisa masuk ke akun MoveMedan.')
        } else {
          setState('error')
          setMessage(
            typeof data?.message === 'string' && data.message
              ? data.message
              : 'Tautan verifikasi tidak valid atau sudah digunakan.',
          )
        }
      } catch {
        if (!cancelled) {
          setState('error')
          setMessage('Gagal terhubung ke server. Periksa koneksi kamu dan coba lagi.')
        }
      }
    }

    verifyToken()
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <main className="min-h-screen bg-neutral-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <span className="inline-block rounded-full bg-[#176b4d]/10 px-3 py-1 text-xs font-semibold text-[#176b4d]">
            MoveMedan
          </span>
          <h1 className="mt-3 text-2xl font-bold text-neutral-900">
            {state === 'loading' && 'Memverifikasi Email'}
            {state === 'success' && 'Email Terverifikasi'}
            {state === 'error' && 'Verifikasi Gagal'}
          </h1>
        </div>

        <p className="text-sm leading-relaxed text-neutral-600">{message}</p>

        {state !== 'loading' && (
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#176b4d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12553d]"
            >
              Kembali ke Beranda &amp; Masuk
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}

export default function VerifikasiEmailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
          <p className="text-sm text-neutral-600">Memuat halaman verifikasi...</p>
        </main>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  )
}