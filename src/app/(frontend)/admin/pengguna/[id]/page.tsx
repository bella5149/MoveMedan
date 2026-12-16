
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ id: string }>
}

function formatDate(value: string | null) {
  if (!value) return '-'

  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default async function UserDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  // Memeriksa sesi administrator
  const {
    data: { user: admin },
  } = await supabase.auth.getUser()

  if (!admin) {
    return <AccessDenied message="Silakan login terlebih dahulu." />
  }

  const [adminProfileRes, targetProfileRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('role')
      .eq('id', admin.id)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('id, full_name, email, role, level, eco_points, created_at')
      .eq('id', id)
      .maybeSingle(),
  ])

  const adminProfile = adminProfileRes.data
  if (adminProfile?.role !== 'admin') {
    return (
      <AccessDenied message="Halaman ini hanya dapat diakses administrator." />
    )
  }

  // Mengambil profil pengguna
  const profile = targetProfileRes.data
  const profileError = targetProfileRes.error

  if (profileError) {
    return (
      <main className="min-h-screen bg-[#f5f8f5] p-8">
        <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6">
          <h1 className="text-xl font-bold text-red-600">
            Gagal mengambil profil
          </h1>
          <p className="mt-3 text-sm text-slate-600">
            {profileError.message}
          </p>
          <Link href="/admin/pengguna" className="mt-5 inline-block text-[#176b4d]">
            ← Kembali ke pengguna
          </Link>
        </div>
      </main>
    )
  }

  if (!profile) notFound()

  // Mengambil seluruh riwayat pengguna
  const [
    lessons,
    quizzes,
    challenges,
    journeys,
    badges,
    modulesReference,
    challengesReference,
    badgesReference,
  ] = await Promise.all([
    supabase
      .from('lesson_progress')
      .select('module_id, is_completed, completed_at, points_earned')
      .eq('user_id', id)
      .order('completed_at', { ascending: false }),

    supabase
      .from('quiz_attempts')
      .select('module_id, score, total_questions, correct_answers, points_earned, completed_at')
      .eq('user_id', id)
      .order('completed_at', { ascending: false }),

    supabase
      .from('user_challenges')
      .select('challenge_id, status, started_at, completed_at, points_earned')
      .eq('user_id', id)
      .order('started_at', { ascending: false }),

    supabase
      .from('challenge_journeys')
      .select('challenge_id, journey_date')
      .eq('user_id', id)
      .order('journey_date', { ascending: false }),

    supabase
      .from('user_badges')
      .select('badge_id, earned_at')
      .eq('user_id', id)
      .order('earned_at', { ascending: false }),

    supabase
      .from('learning_modules')
      .select('id, title'),

    supabase
      .from('challenges')
      .select('id, title'),

    supabase
      .from('badges')
      .select('id, name, icon, description'),
  ])

  // Memetakan ID menjadi nama aslinya
  const moduleNames = new Map(
    (modulesReference.data ?? []).map((item) => [item.id, item.title])
  )

  const challengeNames = new Map(
    (challengesReference.data ?? []).map((item) => [item.id, item.title])
  )

  const badgeDetails = new Map(
    (badgesReference.data ?? []).map((item) => [
      item.id,
      {
        name: item.name,
        icon: item.icon,
        description: item.description,
      },
    ])
  )

  // Menghitung statistik
  const completedLessons =
    lessons.data?.filter((item) => item.is_completed).length ?? 0

  const completedChallenges =
    challenges.data?.filter((item) => item.status === 'completed').length ?? 0

  // Memeriksa error query
  const queryErrors = [
    lessons.error,
    quizzes.error,
    challenges.error,
    journeys.error,
    badges.error,
    modulesReference.error,
    challengesReference.error,
    badgesReference.error,
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      {/* HEADER */}
      <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
        <div>
          <p className="text-xs text-slate-500">
            MoveMedan / Administration / Pengguna
          </p>
          <h1 className="mt-1 text-xl font-bold">
            Detail Pengguna
          </h1>
        </div>

        <Link
          href="/admin/pengguna"
          className="rounded-xl border border-[#dce5d9] px-4 py-2 text-sm font-semibold text-[#176b4d] hover:bg-[#eaf2df]"
        >
          ← Kembali
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-6 lg:p-10">

        {/* PROFIL */}
        <div className="mb-8">
          <span className="rounded-full bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d]">
            USER PROFILE
          </span>

          <div className="mt-5 rounded-2xl border border-[#e2e8dc] bg-white p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf2df] text-2xl font-bold text-[#176b4d]">
                {(profile.full_name || 'U').charAt(0).toUpperCase()}
              </div>

              <div className="flex-1">
                <h2 className="text-2xl font-bold">
                  {profile.full_name || 'Tanpa nama'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {profile.email || '-'}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    profile.role === 'admin'
                      ? 'bg-[#eaf2df] text-[#176b4d]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {profile.role || 'user'}
                </span>
              </div>
            </div>

            <div className="mt-6 grid gap-4 border-t border-[#edf1eb] pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">User ID</p>
                <p className="mt-1 break-all text-sm font-medium">
                  {profile.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Bergabung sejak</p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(profile.created_at)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* STATISTIK */}
        <section>
          <h3 className="mb-4 text-lg font-bold">
            Statistik Pengguna
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Eco Points', profile.eco_points ?? 0],
              ['Level', profile.level ?? 1],
              ['Modul Selesai', completedLessons],
              ['Tantangan Selesai', completedChallenges],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-[#e2e8dc] bg-white p-5"
              >
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-3 text-3xl font-bold text-[#176b4d]">
                  {Number(value).toLocaleString('id-ID')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ERROR */}
        {queryErrors.length > 0 && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Sebagian riwayat belum dapat dimuat.
            {' '}
            {queryErrors.map((error) => error?.message).join(' | ')}
          </div>
        )}

        {/* RIWAYAT */}
        <section className="mt-8 grid gap-6 xl:grid-cols-2">

          {/* PEMBELAJARAN */}
          <HistoryCard title="Riwayat Pembelajaran">
            {lessons.data?.length ? (
              lessons.data.map((item, index) => (
                <HistoryRow
                  key={`${item.module_id}-${index}`}
                  title={
                    moduleNames.get(item.module_id) ??
                    'Modul tidak ditemukan'
                  }
                  subtitle={formatDate(item.completed_at)}
                  status={item.is_completed ? 'Selesai' : 'Belum selesai'}
                  extra={`${item.points_earned ?? 0} poin`}
                />
              ))
            ) : (
              <EmptyState text="Belum ada riwayat pembelajaran." />
            )}
          </HistoryCard>

          {/* KUIS */}
          <HistoryCard title="Riwayat Kuis">
            {quizzes.data?.length ? (
              quizzes.data.map((item, index) => (
                <HistoryRow
                  key={`${item.module_id}-${index}`}
                  title={`Kuis: ${
                    moduleNames.get(item.module_id) ??
                    'Modul tidak ditemukan'
                  }`}
                  subtitle={formatDate(item.completed_at)}
                  status={`${item.correct_answers ?? 0}/${item.total_questions ?? 0} benar`}
                  extra={`Skor: ${item.score ?? 0}`}
                />
              ))
            ) : (
              <EmptyState text="Belum ada riwayat kuis." />
            )}
          </HistoryCard>

          {/* TANTANGAN */}
          <HistoryCard title="Riwayat Tantangan">
            {challenges.data?.length ? (
              challenges.data.map((item, index) => (
                <HistoryRow
                  key={`${item.challenge_id}-${index}`}
                  title={
                    challengeNames.get(item.challenge_id) ??
                    'Tantangan tidak ditemukan'
                  }
                  subtitle={`Mulai: ${formatDate(item.started_at)}`}
                  status={
                    item.status === 'completed'
                      ? 'Selesai'
                      : item.status === 'failed'
                        ? 'Gagal'
                        : 'Sedang berjalan'
                  }
                  extra={`${item.points_earned ?? 0} poin`}
                />
              ))
            ) : (
              <EmptyState text="Belum mengikuti tantangan." />
            )}
          </HistoryCard>

          {/* PERJALANAN */}
          <HistoryCard title="Riwayat Perjalanan">
            {journeys.data?.length ? (
              journeys.data.map((item, index) => (
                <HistoryRow
                  key={`${item.challenge_id}-${index}`}
                  title={
                    challengeNames.get(item.challenge_id) ??
                    'Tantangan tidak ditemukan'
                  }
                  subtitle={formatDate(item.journey_date)}
                  status="Tercatat"
                  extra="Perjalanan"
                />
              ))
            ) : (
              <EmptyState text="Belum ada perjalanan tercatat." />
            )}
          </HistoryCard>

          {/* BADGE */}
          <HistoryCard title="Badge yang Diperoleh">
            {badges.data?.length ? (
              badges.data.map((item, index) => {
                const badge = badgeDetails.get(item.badge_id)

                return (
                  <HistoryRow
                    key={`${item.badge_id}-${index}`}
                    title={badge?.name ?? 'Badge tidak ditemukan'}
                    subtitle={`Diperoleh: ${formatDate(item.earned_at)}`}
                    status="Diperoleh"
                    extra={badge?.icon || '🏅'}
                  />
                )
              })
            ) : (
              <EmptyState text="Belum memperoleh badge." />
            )}
          </HistoryCard>

        </section>
      </main>
    </div>
  )
}

function AccessDenied({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f8f5] p-6">
      <div className="rounded-2xl bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-[#193e30]">
          Akses Ditolak
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          {message}
        </p>

        <Link
          href="/"
          className="mt-5 inline-block text-sm font-semibold text-[#176b4d]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}

function HistoryCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
      <h3 className="mb-4 text-lg font-bold">{title}</h3>
      <div className="divide-y divide-[#edf1eb]">
        {children}
      </div>
    </section>
  )
}

function HistoryRow({
  title,
  subtitle,
  status,
  extra,
}: {
  title: string
  subtitle: string
  status: string
  extra: string
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="text-right">
        <p className="text-xs font-semibold text-[#176b4d]">
          {status}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {extra}
        </p>
      </div>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="py-6 text-center text-sm text-slate-400">
      {text}
    </p>
  )
}
