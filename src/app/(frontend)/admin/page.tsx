
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import AdminCharts from './AdminCharts'
import LogoutButton from './LogoutButton'

export const dynamic = 'force-dynamic'

const menu = [
  { label: 'Dashboard', href: '/admin', icon: '▦' },
  { label: 'Verifikasi Perjalanan', href: '/admin/verifikasi', icon: '✓' },
  { label: 'QR Code Halte', href: '/admin/qr-halte', icon: '▧' },
  { label: 'Manajemen Halte', href: '/admin/halte', icon: '▣' },
  { label: 'Manajemen Rute', href: '/admin/rute', icon: '⇄' },
  { label: 'Pengguna', href: '/admin/pengguna', icon: '♙' },
  { label: 'Modul Pembelajaran', href: '/admin/modul', icon: '▤' },
]

type SubmissionStatus = {
  label: string
  className: string
}

const statusMap: Record<string, SubmissionStatus> = {
  pending: {
    label: 'Menunggu',
    className: 'bg-amber-100 text-amber-700',
  },
  approved: {
    label: 'Disetujui',
    className: 'bg-green-100 text-green-700',
  },
  rejected: {
    label: 'Ditolak',
    className: 'bg-red-100 text-red-700',
  },
}

export default async function AdminPage() {
  const supabase = await createClient()

  // MEMERIKSA SESI LOGIN
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return (
      <AccessMessage
        title="Sesi Login Tidak Ditemukan"
        message="Silakan login kembali melalui MoveMedan."
      />
    )
  }

  // MEMERIKSA ROLE ADMINISTRATOR
  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError || !profile) {
    return (
      <AccessMessage
        title="Profil Tidak Ditemukan"
        message={profileError?.message || 'Profil pengguna tidak ditemukan.'}
      />
    )
  }

  if (profile.role !== 'admin') {
    return (
      <AccessMessage
        title="Akses Administrator Ditolak"
        message="Akun yang sedang login bukan akun administrator."
      />
    )
  }

  // MENGAMBIL STATISTIK PLATFORM
  const [
    usersResult,
    journeysResult,
    pendingResult,
    approvedResult,
    rejectedResult,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true }),

    supabase
      .from('challenge_journeys')
      .select('id', { count: 'exact', head: true }),

    supabase
      .from('challenge_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),

    supabase
      .from('challenge_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'approved'),

    supabase
      .from('challenge_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'rejected'),
  ])

  // MENGAMBIL LIMA PENGAJUAN TERBARU
  const {
    data: recentSubmissions,
    error: recentError,
  } = await supabase
    .from('challenge_submissions')
    .select('id, user_id, challenge_id, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  // MENGAMBIL DATA PERJALANAN TUJUH HARI TERAKHIR
  const jakartaToday = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())

  const todayDate = new Date(`${jakartaToday}T00:00:00.000Z`)
  const chartDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(todayDate)
    date.setUTCDate(todayDate.getUTCDate() - (6 - index))
    return date.toISOString().slice(0, 10)
  })
  const chartStartDate = chartDates[0]

  const {
    data: journeyActivity,
    error: journeyActivityError,
  } = await supabase
    .from('challenge_journeys')
    .select('id, journey_date')
    .gte('journey_date', chartStartDate)
    .lte('journey_date', jakartaToday)

  // MENGUMPULKAN ID PENGGUNA DAN TANTANGAN
  const userIds = [
    ...new Set((recentSubmissions || []).map((item) => item.user_id)),
  ]

  const challengeIds = [
    ...new Set((recentSubmissions || []).map((item) => item.challenge_id)),
  ]

  // MENGAMBIL NAMA PENGGUNA DAN TANTANGAN
  const [recentProfilesResult, recentChallengesResult] = await Promise.all([
    userIds.length > 0
      ? supabase
          .from('profiles')
          .select('id, full_name, email')
          .in('id', userIds)
      : Promise.resolve({ data: [], error: null }),

    challengeIds.length > 0
      ? supabase
          .from('challenges')
          .select('id, title')
          .in('id', challengeIds)
      : Promise.resolve({ data: [], error: null }),
  ])

  // MEMBUAT PEMETAAN ID KE NAMA
  const profileMap = new Map(
    (recentProfilesResult.data || []).map((item) => [item.id, item])
  )

  const challengeMap = new Map(
    (recentChallengesResult.data || []).map((item) => [item.id, item])
  )

  // MENGUMPULKAN ERROR DATABASE
  const errors = [
    usersResult.error,
    journeysResult.error,
    pendingResult.error,
    approvedResult.error,
    rejectedResult.error,
    recentError,
    journeyActivityError,
    recentProfilesResult.error,
    recentChallengesResult.error,
  ].filter(Boolean)

  // DATA STATISTIK
  const statistics = [
    {
      label: 'Total Pengguna',
      value: usersResult.count,
      icon: '♙',
      description: 'Seluruh akun terdaftar',
      href: '/admin/pengguna',
    },
    {
      label: 'Total Perjalanan',
      value: journeysResult.count,
      icon: '↗',
      description: 'Perjalanan yang tercatat',
      href: '/admin/verifikasi',
    },
    {
      label: 'Menunggu Verifikasi',
      value: pendingResult.count,
      icon: '◷',
      description: 'Pengajuan menunggu pemeriksaan',
      href: '/admin/verifikasi',
    },
    {
      label: 'Pengajuan Disetujui',
      value: approvedResult.count,
      icon: '✓',
      description: 'Perjalanan berhasil diverifikasi',
      href: '/admin/verifikasi',
    },
    {
      label: 'Pengajuan Ditolak',
      value: rejectedResult.count,
      icon: '×',
      description: 'Pengajuan tidak disetujui',
      href: '/admin/verifikasi',
    },
  ]

  const activityByDate = new Map<string, number>()
  for (const date of chartDates) activityByDate.set(date, 0)
  for (const journey of journeyActivity || []) {
    const date = String(journey.journey_date)
    if (activityByDate.has(date)) {
      activityByDate.set(date, (activityByDate.get(date) || 0) + 1)
    }
  }

  const dailyChartData = chartDates.map((date) => ({
    date,
    label: new Date(`${date}T00:00:00.000Z`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }),
    total: activityByDate.get(date) || 0,
  }))

  const statusChartData = [
    { label: 'Menunggu', value: pendingResult.count || 0, color: '#d97706' },
    { label: 'Disetujui', value: approvedResult.count || 0, color: '#16a34a' },
    { label: 'Ditolak', value: rejectedResult.count || 0, color: '#dc2626' },
  ]

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 border-r border-[#e2e8dc] bg-white p-5 lg:flex lg:flex-col">
          <Link
            href="/"
            className="mb-10 flex items-center gap-2 text-xl font-extrabold"
          >
            <span className="rounded-xl bg-[#176b4d] p-2 text-white">
              ♧
            </span>
            <span>
              Move<span className="text-[#176b4d]">Medan.</span>
            </span>
          </Link>

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Administration
          </p>

          <nav className="space-y-2">
            {menu.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  index === 0
                    ? 'bg-[#eaf2df] text-[#176b4d]'
                    : 'text-slate-600 hover:bg-[#f5f8f5]'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl bg-[#eaf2df] p-4">
            <p className="text-sm font-semibold">MoveMedan Admin</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Kelola aktivitas dan dukung mobilitas hijau Kota Medan.
            </p>
            <Link
              href="/"
              className="mt-4 block text-sm font-semibold text-[#176b4d]"
            >
              ← Kembali ke website
            </Link>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
            <div>
              <p className="text-xs text-slate-500">
                MoveMedan / Administration
              </p>
              <h1 className="mt-1 text-xl font-bold">
                Dashboard Admin
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold">
                  {profile.full_name || 'Administrator'}
                </p>
                <p className="text-xs text-[#176b4d]">
                  Administrator
                </p>
              </div>
              <LogoutButton />
            </div>
          </header>

          <div className="p-6 lg:p-10">

            {/* WELCOME */}
            <div className="mb-8">
              <span className="rounded-full bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d]">
                MOVE MEDAN MANAGEMENT
              </span>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                Selamat datang, Admin!
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Pantau aktivitas pengguna dan perkembangan mobilitas hijau
                Kota Medan melalui dashboard administrasi MoveMedan.
              </p>
            </div>

            {/* ERROR MESSAGE */}
            {errors.length > 0 && (
              <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Sebagian data dashboard gagal dimuat:
                <ul className="mt-2 list-disc pl-5">
                  {errors.map((error, index) => (
                    <li key={index}>{error?.message}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* STATISTIK PLATFORM */}
            <section>
              <div className="mb-4">
                <h3 className="text-lg font-bold">
                  Statistik Platform
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Ringkasan data aktual dari database MoveMedan.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {statistics.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="group rounded-2xl border border-[#e2e8dc] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        {item.label}
                      </p>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf2df] text-xl font-bold text-[#176b4d]">
                        {item.icon}
                      </span>
                    </div>

                    <p className="mt-4 text-3xl font-bold text-[#176b4d]">
                      {item.value === null
                        ? '—'
                        : item.value.toLocaleString('id-ID')}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {item.description}
                    </p>

                    <p className="mt-4 text-xs font-semibold text-[#176b4d]">
                      Lihat detail →
                    </p>
                  </Link>
                ))}
              </div>
            </section>

            {/* GRAFIK AKTIVITAS */}
            <section className="mt-8">
              <div className="mb-4">
                <h3 className="text-lg font-bold">Analisis Aktivitas</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Ringkasan perjalanan harian dan status pengajuan berdasarkan data Supabase.
                </p>
              </div>
              <AdminCharts
                dailyData={dailyChartData}
                statusData={statusChartData}
              />
            </section>

            {/* PENGELOLAAN PLATFORM */}
            <section className="mt-8">
              <h3 className="mb-4 text-lg font-bold">
                Pengelolaan Platform
              </h3>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

                <Link
                  href="/admin/verifikasi"
                  className="rounded-2xl border border-[#e2e8dc] bg-white p-6 transition hover:shadow-md"
                >
                  <span className="text-2xl text-[#176b4d]">✓</span>
                  <h4 className="mt-4 font-bold">
                    Verifikasi Perjalanan
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Periksa foto, lokasi GPS, dan QR Code dari pengajuan
                    perjalanan pengguna.
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#176b4d]">
                    Buka Verifikasi →
                  </p>
                </Link>

                <Link
                  href="/admin/qr-halte"
                  className="rounded-2xl border border-[#e2e8dc] bg-white p-6 transition hover:shadow-md"
                >
                  <span className="text-2xl text-[#176b4d]">▧</span>
                  <h4 className="mt-4 font-bold">
                    Manajemen QR Halte
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Buat dan kelola QR Code untuk validasi perjalanan
                    di halte.
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#176b4d]">
                    Buka QR Halte →
                  </p>
                </Link>

                <Link
                  href="/admin/halte"
                  className="rounded-2xl border border-[#e2e8dc] bg-white p-6 transition hover:shadow-md"
                >
                  <span className="text-2xl text-[#176b4d]">▣</span>
                  <h4 className="mt-4 font-bold">
                    Manajemen Halte
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Tambah, edit, dan hapus data halte serta atur koridor dan urutannya.
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#176b4d]">
                    Kelola Halte →
                  </p>
                </Link>

                <Link
                  href="/admin/rute"
                  className="rounded-2xl border border-[#e2e8dc] bg-white p-6 transition hover:shadow-md"
                >
                  <span className="text-2xl text-[#176b4d]">⇄</span>
                  <h4 className="mt-4 font-bold">
                    Manajemen Rute
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Kelola kode, nama koridor, titik asal, tujuan, durasi, dan status rute.
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#176b4d]">
                    Kelola Rute →
                  </p>
                </Link>

                <Link
                  href="/admin/pengguna"
                  className="rounded-2xl border border-[#e2e8dc] bg-white p-6 transition hover:shadow-md"
                >
                  <span className="text-2xl text-[#176b4d]">♙</span>
                  <h4 className="mt-4 font-bold">
                    Manajemen Pengguna
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Lihat profil, level, Eco Points, dan riwayat aktivitas
                    setiap pengguna.
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#176b4d]">
                    Buka Pengguna →
                  </p>
                </Link>

                <Link
                  href="/admin/modul"
                  className="rounded-2xl border border-[#e2e8dc] bg-white p-6 transition hover:shadow-md"
                >
                  <span className="text-2xl text-[#176b4d]">▤</span>
                  <h4 className="mt-4 font-bold">
                    Modul Pembelajaran
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Tambah, edit, publikasikan, dan kelola materi edukasi
                    mobilitas berkelanjutan.
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#176b4d]">
                    Kelola Modul →
                  </p>
                </Link>

              </div>
            </section>

            {/* AKTIVITAS TERBARU */}
            <section className="mt-8 rounded-2xl border border-[#e2e8dc] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">
                    Aktivitas Terbaru
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Lima pengajuan perjalanan terbaru dari pengguna.
                  </p>
                </div>

                <Link
                  href="/admin/verifikasi"
                  className="rounded-xl bg-[#176b4d] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Lihat Semua →
                </Link>
              </div>

              <div className="mt-6">
                {!recentSubmissions || recentSubmissions.length === 0 ? (
                  <div className="rounded-xl bg-[#f5f8f5] p-8 text-center">
                    <p className="font-semibold text-[#193e30]">
                      Belum ada aktivitas perjalanan
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Pengajuan perjalanan pengguna akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#e2e8dc]">
                    {recentSubmissions.map((item) => {
                      const recentProfile = profileMap.get(item.user_id)
                      const challenge = challengeMap.get(item.challenge_id)

                      // MENGAMBIL LABEL STATUS DENGAN TIPE YANG AMAN
                      const currentStatus: SubmissionStatus =
                        statusMap[String(item.status)] || {
                          label: String(item.status),
                          className: 'bg-slate-100 text-slate-600',
                        }

                      return (
                        <div
                          key={item.id}
                          className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#193e30]">
                              {recentProfile?.full_name ||
                                recentProfile?.email ||
                                'Pengguna'}
                            </p>

                            <p className="mt-1 text-sm text-slate-600">
                              {challenge?.title ||
                                'Tantangan tidak ditemukan'}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {new Date(item.created_at).toLocaleString(
                                'id-ID',
                                {
                                  dateStyle: 'long',
                                  timeStyle: 'short',
                                  timeZone: 'Asia/Jakarta',
                                }
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${currentStatus.className}`}
                            >
                              {currentStatus.label}
                            </span>

                            <Link
                              href="/admin/verifikasi"
                              className="text-sm font-semibold text-[#176b4d] hover:underline"
                            >
                              Periksa →
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* FOOTER */}
            <div className="mt-10 border-t border-[#e2e8dc] pt-5">
              <p className="text-xs text-slate-400">
                MoveMedan Administration Dashboard · Data terhubung dengan
                Supabase.
              </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}

// KOMPONEN PESAN AKSES
function AccessMessage({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f8f5] p-6">
      <div className="w-full max-w-lg rounded-2xl border border-[#e2e8dc] bg-white p-8">
        <h1 className="text-2xl font-bold text-[#193e30]">
          {title}
        </h1>

        <p className="mt-3 text-sm text-slate-600">
          {message}
        </p>

        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  )
}
