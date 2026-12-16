
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Props = {
  submissionId: string
  status: string
}

export default function ReviewActions({ submissionId, status }: Props) {
  const [loading, setLoading] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const handleReview = async (decision: 'approved' | 'rejected') => {
    const confirmation = window.confirm(
      decision === 'approved'
        ? 'Yakin ingin menyetujui pengajuan ini?'
        : 'Yakin ingin menolak pengajuan ini?'
    )

    if (!confirmation) return

    setLoading(true)
    setError('')

    try {
      const supabase = createClient()

      const { data, error: rpcError } = await supabase.rpc(
        'admin_review_challenge_submission',
        {
          p_submission_id: submissionId,
          p_decision: decision,
          p_review_note: note.trim() || null,
        }
      )

      if (rpcError) throw rpcError
      if (!data?.success) throw new Error('Proses review gagal.')

      window.location.reload()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memproses pengajuan.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (status !== 'pending') {
    return (
      <p className="text-sm text-slate-500">
        Pengajuan ini sudah direview.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-sm font-semibold">
          Catatan Admin (Opsional)
        </label>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Tambahkan catatan untuk pengguna..."
          rows={3}
          disabled={loading}
          className="w-full rounded-xl border border-[#dce5d8] p-3 text-sm outline-none focus:border-[#176b4d]"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => handleReview('approved')}
          disabled={loading}
          className="rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Memproses...' : '✓ Setujui Pengajuan'}
        </button>

        <button
          onClick={() => handleReview('rejected')}
          disabled={loading}
          className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 disabled:opacity-50"
        >
          ✕ Tolak Pengajuan
        </button>
      </div>
    </div>
  )
}
