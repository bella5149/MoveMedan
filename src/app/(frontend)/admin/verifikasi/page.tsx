
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ReviewActions from './ReviewActions'

export const dynamic = 'force-dynamic'

type Submission = {
  id: string
  user_id: string
  challenge_id: string
  photo_path: string
  latitude: number
  longitude: number
  accuracy_m: number | null
  status: string
  review_note: string | null
  journey_date: string
  created_at: string
}

export default async function VerificationPage() {
  const supabase = await createClient()

  const { data: authData, error: authError } =
    await supabase.auth.getUser()

  if (authError || !authData.user) redirect('/')

  const [profileRes, submissionsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single(),
    supabase
      .from('challenge_submissions')
      .select('*')
      .order('created_at', { ascending: false }),
  ])

  const profile = profileRes.data
  if (profile?.role !== 'admin') redirect('/')

  const submissions = submissionsRes.data
  const error = submissionsRes.error

  const rows = (submissions ?? []) as Submission[]

  const userIds = [...new Set(rows.map(item => item.user_id))]
  const challengeIds = [...new Set(rows.map(item => item.challenge_id))]

  const [{ data: users }, { data: challenges }] = await Promise.all([
    userIds.length
      ? supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', userIds)
      : Promise.resolve({ data: [] }),

    challengeIds.length
      ? supabase
          .from('challenges')
          .select('id, title')
          .in('id', challengeIds)
      : Promise.resolve({ data: [] }),
  ])

  const userMap = new Map(
    (users ?? []).map(user => [user.id, user])
  )

  const challengeMap = new Map(
    (challenges ?? []).map(challenge => [challenge.id, challenge])
  )

  const submissionsWithPhotos = await Promise.all(
    rows.map(async item => {
      const { data: photo } = await supabase.storage
        .from('challenge-proofs')
        .createSignedUrl(item.photo_path, 600)

      return {
        ...item,
        photoUrl: photo?.signedUrl ?? null,
      }
    })
  )

  const pending = rows.filter(item => item.status === 'pending').length
  const approved = rows.filter(item => item.status === 'approved').length
  const rejected = rows.filter(item => item.status === 'rejected').length

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
        <div>
          <Link href="/admin" className="text-xs text-slate-500">
            MoveMedan / Administration
          </Link>

          <h1 className="mt-1 text-xl font-bold">
            Verifikasi Perjalanan
          </h1>
        </div>

        <Link
          href="/admin"
          className="rounded-xl border border-[#dce5d8] px-4 py-2 text-sm font-medium"
        >
          ← Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-6 lg:p-10">
        <div className="mb-8">
          <span className="rounded-full bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d]">
            CHALLENGE MANAGEMENT
          </span>

          <h2 className="mt-4 text-3xl font-bold">
            Pengajuan Bukti Perjalanan
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Periksa bukti foto, lokasi GPS, dan informasi pengajuan pengguna.
          </p>
        </div>

        {/* Statistik pengajuan */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            ['Menunggu Verifikasi', pending, 'text-amber-600'],
            ['Disetujui', approved, 'text-[#176b4d]'],
            ['Ditolak', rejected, 'text-red-600'],
          ].map(([label, value, color]) => (
            <div
              key={String(label)}
              className="rounded-2xl border border-[#e2e8dc] bg-white p-5"
            >
              <p className="text-sm text-slate-500">{label}</p>

              <p className={`mt-3 text-3xl font-bold ${color}`}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Gagal mengambil data pengajuan: {error.message}
          </div>
        )}

        {/* Empty state */}
        {!error && rows.length === 0 && (
          <div className="rounded-2xl border border-[#e2e8dc] bg-white p-10 text-center">
            <div className="text-4xl">📋</div>

            <h3 className="mt-4 text-lg font-bold">
              Belum Ada Pengajuan
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Pengajuan bukti perjalanan pengguna akan muncul di halaman ini.
            </p>
          </div>
        )}

        {/* Daftar pengajuan */}
        <div className="space-y-5">
          {submissionsWithPhotos.map(item => {
            const user = userMap.get(item.user_id)
            const challenge = challengeMap.get(item.challenge_id)

            const statusLabel =
              item.status === 'approved'
                ? 'Disetujui'
                : item.status === 'rejected'
                  ? 'Ditolak'
                  : 'Menunggu'

            const statusStyle =
              item.status === 'approved'
                ? 'bg-green-100 text-green-700'
                : item.status === 'rejected'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-amber-100 text-amber-700'

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#e2e8dc] bg-white"
              >
                {/* Header pengajuan */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0e9] p-5">
                  <div>
                    <h3 className="font-bold">
                      {challenge?.title ?? 'Tantangan tidak ditemukan'}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Pengajuan{' '}
                      {new Date(item.created_at).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                        timeZone: 'Asia/Jakarta',
                      })}{' '}
                      WIB
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-2 text-xs font-semibold ${statusStyle}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                {/* Foto dan informasi */}
                <div className="grid gap-6 p-5 md:grid-cols-[260px_1fr]">
                  <div>
                    {item.photoUrl ? (
                      <a
                        href={item.photoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={item.photoUrl}
                          alt="Bukti perjalanan pengguna"
                          className="h-64 w-full rounded-xl border border-[#e2e8dc] object-cover"
                        />
                      </a>
                    ) : (
                      <div className="flex h-64 items-center justify-center rounded-xl bg-[#f5f8f5] text-sm text-slate-500">
                        Foto tidak tersedia
                      </div>
                    )}
                  </div>

                  <div className="space-y-5">
                    {/* Informasi pengguna */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Informasi Pengguna
                      </p>

                      <p className="mt-2 font-semibold">
                        {user?.full_name ?? 'Nama tidak tersedia'}
                      </p>

                      <p className="text-sm text-slate-500">
                        {user?.email ?? item.user_id}
                      </p>
                    </div>

                    {/* Lokasi GPS */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Lokasi GPS
                      </p>

                      <p className="mt-2 text-sm">
                        Latitude: {item.latitude}
                      </p>

                      <p className="text-sm">
                        Longitude: {item.longitude}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Akurasi GPS:{' '}
                        {item.accuracy_m != null
                          ? `${item.accuracy_m} meter`
                          : 'Tidak tersedia'}
                      </p>

                      <a
                        href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-sm font-semibold text-[#176b4d] underline"
                      >
                        Lihat lokasi di Google Maps →
                      </a>
                    </div>

                    {/* Tanggal perjalanan */}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Tanggal Perjalanan
                      </p>

                      <p className="mt-2 text-sm">
                        {item.journey_date}
                      </p>
                    </div>

                    {/* Catatan review sebelumnya */}
                    {item.review_note && (
                      <div className="rounded-xl bg-[#f5f8f5] p-4">
                        <p className="text-xs font-semibold text-slate-500">
                          Catatan Admin
                        </p>

                        <p className="mt-1 text-sm">
                          {item.review_note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tombol persetujuan dan penolakan */}
                <div className="border-t border-[#edf0e9] p-5">
                  <ReviewActions
                    submissionId={item.id}
                    status={item.status}
                  />
                </div>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}
