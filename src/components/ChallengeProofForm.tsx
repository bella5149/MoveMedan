'use client'

import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { createClient } from '@/lib/supabase/client'

type Props = {
  challengeId: string
  challengeTitle: string
  method?: 'qr' | 'photo' | 'reflection'
  onClose: () => void
  onSubmitted: () => void
}

const inputClass = 'mt-2 block w-full rounded-xl border border-[#d5dfcf] bg-white px-4 py-3 text-sm outline-none focus:border-[#176b4d]'
const primaryButton = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#10563d] disabled:cursor-not-allowed disabled:opacity-50'
const secondaryButton = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-[#d9e3d4] bg-white px-5 py-3 text-sm font-semibold text-[#204c3b] hover:bg-[#edf4e9] disabled:opacity-50'

export default function ChallengeProofForm({
  challengeId,
  challengeTitle,
  method = 'qr',
  onClose,
  onSubmitted,
}: Props) {
  const [qrToken, setQrToken] = useState('')
  const [scanning, setScanning] = useState(false)
  const [photo, setPhoto] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [scannerMessage, setScannerMessage] = useState('')
  const [reflection, setReflection] = useState('')
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const scannerElementId = 'movemedan-challenge-qr-reader'

  useEffect(() => {
    if (!scanning) return

    let active = true
    const scanner = new Html5Qrcode(scannerElementId)
    scannerRef.current = scanner

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          if (!active) return
          let token = decodedText.trim()
          try {
            const parsed = new URL(token)
            token = parsed.searchParams.get('token') || token
          } catch {
            // QR berisi token langsung, bukan URL.
          }
          setQrToken(token)
          setScannerMessage('QR Code berhasil dipindai.')
          setScanning(false)
          try {
            await scanner.stop()
            scanner.clear()
          } catch {
            // Kamera mungkin sudah berhenti.
          }
        },
        () => {
          // Pembacaan frame yang belum berisi QR tidak perlu ditampilkan sebagai error.
        },
      )
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error
            ? `Kamera tidak dapat dibuka: ${err.message}`
            : 'Kamera tidak dapat dibuka. Periksa izin kamera browser.',
        )
        setScanning(false)
      })

    return () => {
      active = false
      if (scannerRef.current?.isScanning) {
        void scannerRef.current.stop().then(() => scannerRef.current?.clear()).catch(() => undefined)
      }
    }
  }, [scanning])

  const submitProof = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (method === 'qr' && !qrToken.trim()) {
      setError('Pindai QR Code halte terlebih dahulu.')
      return
    }
    if (method === 'reflection' && reflection.trim().length < 20) {
      setError('Tuliskan refleksi minimal 20 karakter agar dapat ditinjau admin.')
      return
    }
    if (!photo) {
      setError('Pilih foto dokumentasi sebagai bukti tantangan.')
      return
    }
    if (!photo.type.startsWith('image/')) {
      setError('File bukti harus berupa gambar.')
      return
    }
    if (photo.size > 8 * 1024 * 1024) {
      setError('Ukuran foto maksimal 8 MB.')
      return
    }

    setSubmitting(true)
    try {
      const supabase = createClient()
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError
      if (!authData.user) throw new Error('Sesi login tidak ditemukan. Silakan login kembali.')

      const extension = photo.name.split('.').pop()?.toLowerCase() || 'jpg'
      const safeExtension = /^[a-z0-9]+$/.test(extension) ? extension : 'jpg'
      const filePath = `${authData.user.id}/${crypto.randomUUID()}.${safeExtension}`

      const { error: uploadError } = await supabase.storage
        .from('challenge-proofs')
        .upload(filePath, photo, {
          contentType: photo.type,
          upsert: false,
        })
      if (uploadError) throw uploadError

      const { data, error: rpcError } = method === 'qr'
        ? await supabase.rpc('submit_challenge_proof', {
            p_challenge_id: challengeId,
            p_qr_token: qrToken.trim(),
            p_photo_path: filePath,
          })
        : await supabase.rpc('submit_challenge_activity', {
            p_challenge_id: challengeId,
            p_submission_method: method,
            p_photo_path: filePath,
            p_reflection_text: method === 'reflection' ? reflection.trim() : null,
          })

      if (rpcError) {
        await supabase.storage.from('challenge-proofs').remove([filePath])
        throw rpcError
      }
      if (!data?.success) {
        await supabase.storage.from('challenge-proofs').remove([filePath])
        throw new Error(data?.message || 'Pengajuan bukti perjalanan gagal disimpan.')
      }

      onSubmitted()
    } catch (submitError: unknown) {
      let message = 'Terjadi kesalahan saat mengirim bukti perjalanan.'

      if (submitError instanceof Error) {
        message = submitError.message
      } else if (typeof submitError === 'object' && submitError !== null && 'message' in submitError) {
        const errorMessage = (submitError as { message?: unknown }).message
        if (typeof errorMessage === 'string' && errorMessage.trim()) {
          message = errorMessage
        }
      } else if (typeof submitError === 'string' && submitError.trim()) {
        message = submitError
      }

      console.error('Gagal mengirim bukti perjalanan:', submitError)
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#103b2d]/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="challenge-proof-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#f5f8f5] p-6 shadow-2xl md:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[.16em] text-[#176b4d]">VERIFIKASI PERJALANAN</p>
            <h2 id="challenge-proof-title" className="mt-2 text-2xl font-semibold">Kirim Bukti Perjalanan</h2>
            <p className="mt-2 text-sm text-slate-600">{challengeTitle}</p>
          </div>
          <button type="button" className={secondaryButton} onClick={onClose} disabled={submitting}>Tutup</button>
        </div>

        <form onSubmit={submitProof} className="space-y-6">
          <div className="rounded-2xl border border-[#e0e7da] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">1. {method === 'qr' ? 'QR Code halte' : method === 'reflection' ? 'Refleksi pengalaman' : 'Dokumentasi aktivitas'}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">{method === 'qr' ? 'Pindai QR Code yang tersedia di halte.' : method === 'reflection' ? 'Ceritakan informasi halte atau rute yang kamu bagikan kepada orang lain.' : 'Dokumentasikan perjalanan atau kebiasaan ramah lingkungan yang kamu lakukan.'}</p>
              </div>
              {method === 'qr' && <button
                type="button"
                className={secondaryButton}
                onClick={() => { setError(''); setScannerMessage(''); setScanning((value) => !value) }}
              >
                {scanning ? 'Tutup Kamera' : 'Scan QR'}
              </button>}
            </div>

            {method === 'qr' && scanning && (
              <div className="mt-4 overflow-hidden rounded-xl border border-[#d9e3d4] bg-black p-2">
                <div id={scannerElementId} className="w-full" />
              </div>
            )}

            {method === 'qr' && scannerMessage && <p className="mt-3 text-sm font-medium text-[#176b4d]">{scannerMessage}</p>}
            {method === 'qr' && <label className="mt-4 block text-sm font-medium">
              Token QR Code
              <input
                className={inputClass}
                value={qrToken}
                onChange={(event) => setQrToken(event.target.value)}
                placeholder="Token akan terisi setelah QR dipindai"
                autoComplete="off"
              />
            </label>}
            {method === 'reflection' && <label className="mt-4 block text-sm font-medium">Ceritakan pengalamanmu<textarea className={`${inputClass} min-h-28`} value={reflection} onChange={event => setReflection(event.target.value)} placeholder="Contoh: Saya membagikan informasi halte dan cara mengecek arah koridor kepada teman..." maxLength={1000} /><span className="mt-1 block text-xs text-slate-500">{reflection.length}/1000 karakter</span></label>}
          </div>

          <div className="rounded-2xl border border-[#e0e7da] bg-white p-5">
            <h3 className="font-semibold">2. Foto dokumentasi</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">Unggah foto pendukung aktivitas. Maksimal 8 MB.</p>
            <input
              className={inputClass}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(event) => setPhoto(event.target.files?.[0] || null)}
            />
            {photo && <p className="mt-2 text-xs text-[#176b4d]">Dipilih: {photo.name} ({(photo.size / 1024 / 1024).toFixed(2)} MB)</p>}
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-800">{error}</p>}

          <div className="rounded-xl bg-[#eaf0e2] p-4 text-xs leading-6 text-slate-600">
            Pengajuan akan berstatus menunggu verifikasi. Poin dan progres tantangan baru diperbarui setelah admin menyetujui bukti. {method === 'qr' ? 'QR halte dan foto' : method === 'reflection' ? 'Refleksi dan foto' : 'Foto dokumentasi'} menjadi bukti pengajuan.
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" className={secondaryButton} onClick={onClose} disabled={submitting}>Batal</button>
            <button type="submit" className={primaryButton} disabled={submitting || scanning}>
              {submitting ? 'Mengirim Bukti…' : 'Kirim untuk Verifikasi'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
