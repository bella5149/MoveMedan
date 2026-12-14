'use client'

import React, { useMemo, useState } from 'react'
import { postActivity } from './api'
import type { ActivityEventItem, LearningLessonItem, MoveUser, MoveView } from './types'

interface LearningViewProps {
  user: MoveUser | null
  events: ActivityEventItem[]
  onNavigate: (view: MoveView) => void
  onRefreshActivity: () => Promise<void> | void
}

const LESSONS: LearningLessonItem[] = [
  {
    slug: 'mengenal-transportasi-umum',
    number: '01',
    duration: '5 mnt',
    durationBanner: '5 MENIT',
    points: 30,
    title: 'Mengenal transportasi umum di Medan',
    shortDesc: 'Kenali pilihan moda, titik perpindahan, dan cara memilih moda yang sesuai.',
    heroSubtitle: 'Kenali pilihan perjalanan sehari-hari dan kapan setiap moda berguna.',
    accent: 'mint',
    icon: 'bus',
    steps: [
      {
        number: '01',
        title: 'Mulai dari tujuan',
        description:
          'Tentukan lokasi rumah, sekolah, kampus, atau kantor. Periksa jarak berjalan kaki ke halte terdekat di kedua ujung perjalanan.',
      },
      {
        number: '02',
        title: 'Kenali pilihan moda',
        description:
          'Gunakan bus kota seperti Bus Listrik Medan untuk perjalanan yang terhubung koridor. Angkot atau kereta bisa melengkapi perjalanan sesuai lokasi dan jadwal.',
      },
      {
        number: '03',
        title: 'Bandingkan perjalanan lengkap',
        description:
          'Pertimbangkan waktu berjalan, menunggu, dan berpindah moda, bukan hanya waktu di kendaraan. Siapkan pilihan cadangan bila layanan berubah.',
      },
    ],
    quizQuestion: 'Apa yang sebaiknya dibandingkan saat memilih moda?',
    quizOptions: [
      'Total waktu perjalanan dan akses ke halte.',
      'Warna eksterior kendaraan yang melintas.',
      'Hanya tarif parkir di pusat perbelanjaan.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Total waktu perjalanan dan akses ke halte.',
  },
  {
    slug: 'pengenalan-trans-metro-deli',
    number: '02',
    duration: '6 mnt',
    durationBanner: '6 MENIT',
    points: 30,
    title: 'Pengenalan Trans Metro Deli',
    shortDesc: 'Pahami layanan Bus Listrik Medan dan lima koridor utamanya.',
    heroSubtitle: 'Kenali layanan Bus Listrik Medan dan peran Lapangan Merdeka.',
    accent: 'cream',
    icon: 'bus',
    steps: [
      {
        number: '01',
        title: 'Kenali nama layanannya',
        description:
          'Trans Metro Deli adalah nama yang dikenal warga. Rujukan rute K1-K5 pada desain ini memakai daftar Bus Listrik Medan.',
      },
      {
        number: '02',
        title: 'Kenali lima koridor',
        description:
          'K1 menghubungkan Amplas dan Pinang Baris; K2 J City dan Plaza Medan Fair; K3 Belawan, K4 Pasar Induk, dan K5 Bandar Khalipah terhubung dengan Lapangan Merdeka.',
      },
      {
        number: '03',
        title: 'Gunakan titik perpindahan',
        description:
          'Ketika berpindah di Lapangan Merdeka, periksa nama halte, arah bus berikutnya, dan sisi jalan sebelum melanjutkan.',
      },
    ],
    quizQuestion: 'Di mana kamu bisa berpindah antara K3 dan K5?',
    quizOptions: [
      'Lapangan Merdeka.',
      'Terminal Pinang Baris.',
      'Stasiun Lubuk Pakam.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Lapangan Merdeka.',
  },
  {
    slug: 'mengenal-rute-dan-halte',
    number: '03',
    duration: '7 mnt',
    durationBanner: '7 MENIT',
    points: 30,
    title: 'Mengenal rute dan lokasi halte',
    shortDesc: 'Baca kode koridor, bedakan arah tujuan, dan temukan halte terdekat.',
    heroSubtitle: 'Baca nomor koridor, arah tujuan, dan urutan halte sebelum berangkat.',
    accent: 'mint',
    icon: 'pin',
    steps: [
      {
        number: '01',
        title: 'Temukan halte asal dan tujuan',
        description:
          'Cari nama lokasi di daftar halte. Jika satu halte memiliki akhiran 1 atau 2, periksa posisi dan arah pada daftar sebelum memilih.',
      },
      {
        number: '02',
        title: 'Cocokkan arah perjalanan',
        description:
          'Nama koridor saja tidak cukup. K1 arah Amplas dan K1 arah Pinang Baris memiliki susunan halte berbeda.',
      },
      {
        number: '03',
        title: 'Siapkan titik turun',
        description:
          'Catat satu halte sebelum tujuanmu agar siap turun. Jika perlu pindah bus, cek sambungan pada peta dan daftar arah.',
      },
    ],
    quizQuestion: 'Apakah kode K1 saja cukup untuk memilih bus?',
    quizOptions: [
      'Tidak. Cocokkan juga arah terminal tujuan.',
      'Ya, karena arah pergi dan pulang selalu berhenti di halte yang sama persis.',
      'Cukup melihat warna bus tanpa membaca papan arah.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Tidak. Cocokkan juga arah terminal tujuan.',
  },
  {
    slug: 'cara-menggunakan-trans-metro-deli',
    number: '04',
    duration: '6 mnt',
    durationBanner: '6 MENIT',
    points: 30,
    title: 'Cara menggunakan Trans Metro Deli',
    shortDesc: 'Siapkan metode pembayaran dan ketahui langkah naik serta turun.',
    heroSubtitle: 'Ketahui langkah naik, membayar, dan turun dengan nyaman.',
    accent: 'cream',
    icon: 'book',
    steps: [
      {
        number: '01',
        title: 'Tunggu di halte yang tepat',
        description:
          'Pastikan halte sesuai dengan arah tujuan. Berdiri di area tunggu dan biarkan penumpang turun sebelum naik.',
      },
      {
        number: '02',
        title: 'Siapkan cara bayar',
        description:
          'Siapkan kartu uang elektronik atau QRIS. Konfirmasi tarif dan ketentuan terkini di halte atau kepada petugas.',
      },
      {
        number: '03',
        title: 'Bersiap turun',
        description:
          'Perhatikan pengumuman atau tanda lokasi. Bergerak ke arah pintu saat aman, lalu keluar dengan tertib ketika bus berhenti.',
      },
    ],
    quizQuestion: 'Kapan kamu naik ke bus?',
    quizOptions: [
      'Setelah bus berhenti dan penumpang selesai turun.',
      'Saat bus masih melambat sebelum berhenti di halte.',
      'Bersamaan dengan penumpang yang sedang keluar pintu.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Setelah bus berhenti dan penumpang selesai turun.',
  },
  {
    slug: 'panduan-perjalanan-pertama',
    number: '05',
    duration: '8 mnt',
    durationBanner: '8 MENIT',
    points: 30,
    title: 'Panduan perjalanan pertama',
    shortDesc: 'Rencanakan perjalanan dari titik awal sampai tujuan, langkah demi langkah.',
    heroSubtitle: 'Contoh: naik K1 dari Terminal Amplas menuju Lapangan Merdeka.',
    accent: 'mint',
    icon: 'pin',
    steps: [
      {
        number: '01',
        title: 'Sebelum berangkat',
        description:
          'Buka K1 arah Terminal Pinang Baris. Pastikan Terminal Amplas adalah halte awal dan Lapangan Merdeka tercantum dalam urutan arah itu.',
      },
      {
        number: '02',
        title: 'Saat naik bus',
        description:
          'Antre di area tunggu Terminal Amplas, cek papan arah, lalu siapkan kartu uang elektronik atau QRIS. Tanyakan ke petugas bila ragu.',
      },
      {
        number: '03',
        title: 'Menjelang turun',
        description:
          'Setelah Kesawan, bersiaplah turun di Lapangan Merdeka. Bila akan melanjutkan perjalanan, cek lokasi halte sambungan sebelum menyeberang.',
      },
    ],
    quizQuestion: 'Dari Amplas ke Lapangan Merdeka, pilih K1 arah mana?',
    quizOptions: [
      'Arah Terminal Pinang Baris.',
      'Arah Terminal Amplas.',
      'Arah Pasar Belawan.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Arah Terminal Pinang Baris.',
  },
  {
    slug: 'etika-transportasi-umum',
    number: '06',
    duration: '4 mnt',
    durationBanner: '4 MENIT',
    points: 30,
    title: 'Etika menggunakan transportasi umum',
    shortDesc: 'Antre, beri ruang saat penumpang turun, dan utamakan kursi prioritas.',
    heroSubtitle: 'Jaga kenyamanan bersama dari halte hingga di dalam bus.',
    accent: 'cream',
    icon: 'ribbon',
    steps: [
      {
        number: '01',
        title: 'Antre secara tertib',
        description:
          'Berdiri di area tunggu, hindari menghalangi pintu, dan beri ruang bagi penumpang yang turun sebelum naik.',
      },
      {
        number: '02',
        title: 'Hormati kebutuhan penumpang',
        description:
          'Utamakan kursi prioritas untuk lansia, ibu hamil, penyandang disabilitas, dan penumpang yang membutuhkannya.',
      },
      {
        number: '03',
        title: 'Jaga ruang bersama',
        description:
          'Simpan barang agar tidak menghalangi lorong, gunakan volume suara rendah, dan bawa pulang sampahmu.',
      },
    ],
    quizQuestion: 'Apa yang dilakukan jika kamu duduk di kursi prioritas dan ada yang membutuhkan?',
    quizOptions: [
      'Tawarkan kursimu.',
      'Tetap duduk sambil memakai earphone.',
      'Meminta penumpang tersebut berdiri di dekat pintu.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Tawarkan kursimu.',
  },
  {
    slug: 'manfaat-lingkungan',
    number: '07',
    duration: '5 mnt',
    durationBanner: '5 MENIT',
    points: 30,
    title: 'Manfaat transportasi umum bagi lingkungan',
    shortDesc: 'Pelajari kaitan penggunaan kendaraan pribadi, kemacetan, dan emisi CO2.',
    heroSubtitle: 'Pahami bagaimana pilihan moda memengaruhi kondisi jalan dan emisi.',
    accent: 'mint',
    icon: 'leaf',
    steps: [
      {
        number: '01',
        title: 'Berbagi ruang jalan',
        description:
          'Satu bus dapat membawa banyak penumpang. Ketika orang beralih dari kendaraan pribadi, kebutuhan ruang jalan per orang berkurang.',
      },
      {
        number: '02',
        title: 'Pahami emisi per penumpang',
        description:
          'Emisi per penumpang dipengaruhi sumber energi, jarak, dan banyaknya orang dalam kendaraan. Bus listrik tidak menghasilkan emisi knalpot saat beroperasi.',
      },
      {
        number: '03',
        title: 'Coba satu perubahan terukur',
        description:
          'Bandingkan perjalanan yang sama di kalkulator, lalu coba mengganti satu perjalanan kendaraan pribadi dengan bus. Catat pengalamanmu.',
      },
    ],
    quizQuestion: 'Mengapa tingkat keterisian bus memengaruhi emisi per penumpang?',
    quizOptions: [
      'Emisi perjalanan dibagi ke lebih banyak penumpang.',
      'Jarak tempuh jalan raya otomatis memendek saat bus penuh.',
      'Kapasitas baterai tidak terpengaruh oleh rute perjalanan.',
    ],
    correctIndex: 0,
    answerNote: 'Jawaban: Emisi perjalanan dibagi ke lebih banyak penumpang.',
  },
]

function LessonGlyph({ icon }: { icon: LearningLessonItem['icon'] }) {
  if (icon === 'pin') {
    return (
      <svg className="h-6 w-6 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    )
  }
  if (icon === 'book') {
    return (
      <svg className="h-6 w-6 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
        <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
      </svg>
    )
  }
  if (icon === 'ribbon') {
    return (
      <svg className="h-6 w-6 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="12" cy="8" r="5" />
        <path d="M8.5 12.5 7 21l5-3 5 3-1.5-8.5" />
      </svg>
    )
  }
  if (icon === 'leaf') {
    return (
      <svg className="h-6 w-6 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    )
  }
  return (
    <svg className="h-6 w-6 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
      <rect x="4" y="4" width="16" height="13" rx="2.5" />
      <path d="M4 11h16M8 17v2.5M16 17v2.5" />
      <circle cx="8" cy="14" r="1" fill="currentColor" />
      <circle cx="16" cy="14" r="1" fill="currentColor" />
    </svg>
  )
}

export function LearningView({ user, events, onNavigate, onRefreshActivity }: LearningViewProps) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [chosenAnswer, setChosenAnswer] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const completedSlugs = useMemo(() => {
    return new Set(
      events
        .filter((ev) => ev.type === 'lesson' && ev.targetSlug)
        .map((ev) => ev.targetSlug as string),
    )
  }, [events])

  const activeLesson = useMemo(
    () => LESSONS.find((l) => l.slug === selectedSlug) ?? null,
    [selectedSlug],
  )

  function openLesson(slug: string) {
    if (!user) {
      onNavigate('login')
      return
    }
    setSelectedSlug(slug)
    setChosenAnswer(null)
    setFeedback(null)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  async function handleComplete(lesson: LearningLessonItem) {
    setFeedback(null)
    if (!user) {
      onNavigate('login')
      return
    }
    const answerToSend = chosenAnswer !== null ? chosenAnswer : lesson.correctIndex
    setSubmitting(true)
    try {
      const res = await postActivity({
        action: 'lesson',
        slug: lesson.slug,
        answerIndex: answerToSend,
      })
      if (!res.ok) {
        setFeedback(res.data?.error || 'Gagal mencatat penyelesaian materi.')
        return
      }
      setFeedback(`Materi selesai! +${lesson.points} Eco Points ditambahkan ke akunmu.`)
      await onRefreshActivity()
    } finally {
      setSubmitting(false)
    }
  }

  if (activeLesson) {
    const alreadyDone = completedSlugs.has(activeLesson.slug)
    return (
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <button
          type="button"
          onClick={() => setSelectedSlug(null)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#176b4d] hover:underline"
        >
          <span>←</span>
          <span>Kembali ke Mobility Learning</span>
        </button>

        <div className="mt-4 rounded-[28px] border border-[#e2e8df] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#eef7f2] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
              MATERI {activeLesson.number}/07 · {activeLesson.durationBanner}
            </span>
            <span className="text-[11px] font-bold tracking-wider text-[#64748b] uppercase">
              MOVEMEDAN / MEDAN, SUMATERA UTARA
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-[#0f172a] sm:text-4xl">
            {activeLesson.title}
          </h1>
          <p className="mt-2 text-sm text-[#475569]">{activeLesson.heroSubtitle}</p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {activeLesson.steps.map((step) => (
              <div
                key={step.number}
                className="flex gap-4 rounded-2xl border border-[#e2e8df] bg-white p-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef7f2] text-xs font-extrabold text-[#176b4d]">
                  {step.number}
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#0f172a]">{step.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl bg-[#0f3d2e] p-6 text-white">
              <div className="text-[11px] font-extrabold tracking-wider text-emerald-200/85 uppercase">
                Hadiah penyelesaian
              </div>
              <div className="mt-1.5 text-3xl font-black text-[#f5c84c]">
                +{activeLesson.points} Eco Points
              </div>
              <p className="mt-1.5 text-xs text-emerald-100/85">
                Selesaikan bacaan dan cek pemahamanmu.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e2e8df] bg-white p-6">
              <div className="text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
                CEK PEMAHAMAN
              </div>
              <p className="mt-2 text-sm font-bold text-[#0f172a]">
                {activeLesson.quizQuestion}
              </p>

              <div className="mt-3 space-y-2">
                {activeLesson.quizOptions.map((opt, idx) => {
                  const selected = chosenAnswer === idx
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setChosenAnswer(idx)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        selected
                          ? 'border-[#176b4d] bg-[#eef7f2] text-[#0f172a]'
                          : 'border-[#e2e8df] bg-[#fafcf9] text-[#334155] hover:border-[#176b4d]/40'
                      }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>

              <div className="mt-3 rounded-xl border border-[#cbe2d6] bg-[#f4fbf7] px-3.5 py-2.5 text-xs font-semibold text-[#176b4d]">
                {activeLesson.answerNote}
              </div>

              {feedback && (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                  {feedback}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleComplete(activeLesson)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b4d] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[#12563e] disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'Menyimpan...'
                    : alreadyDone
                      ? 'Selesai ✓'
                      : 'Tandai Selesai ✓'}
                </span>
              </button>

              <p className="mt-2.5 text-center text-[11px] text-[#64748b]">
                Tampilan akun setelah masuk contoh materi dan umpan balik.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <div className="text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
        PUSAT PEMBELAJARAN
      </div>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
        Belajar naik transportasi umum
      </h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Materi singkat untuk pelajar, mahasiswa, dan pekerja di Kota Medan.
      </p>

      {!user && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d6e5dc] bg-white px-5 py-4">
          <div className="flex items-center gap-3 text-xs font-semibold text-[#1e293b] sm:text-sm">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef7f2] text-[#176b4d]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="11" width="16" height="9" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            </span>
            <span>
              Masuk untuk membuka materi, menyimpan progres, dan mengumpulkan Eco Points.
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="rounded-xl bg-[#176b4d] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#12563e]"
          >
            Masuk untuk belajar
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {LESSONS.map((lesson) => {
          const isDone = completedSlugs.has(lesson.slug)
          return (
            <div
              key={lesson.slug}
              className="flex flex-col justify-between rounded-2xl border border-[#e2e8df] bg-white p-3.5"
            >
              <div>
                <div
                  className={`flex items-center justify-between rounded-xl px-3.5 py-4 ${
                    lesson.accent === 'mint' ? 'bg-[#e6f2ec]' : 'bg-[#f6efe0]'
                  }`}
                >
                  <span className="text-xs font-extrabold text-[#176b4d]">{lesson.number}</span>
                  <LessonGlyph icon={lesson.icon} />
                  <span className="text-[11px] font-bold text-[#475569]">
                    {lesson.duration} · +{lesson.points} poin
                  </span>
                </div>

                <div className="px-1 pt-4">
                  <h2 className="text-base leading-snug font-extrabold text-[#0f172a]">
                    {lesson.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                    {lesson.shortDesc}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between px-1 pb-1">
                <button
                  type="button"
                  onClick={() => openLesson(lesson.slug)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6dfd6] bg-white px-3.5 py-2 text-xs font-bold text-[#0f172a] transition hover:border-[#176b4d] hover:text-[#176b4d]"
                >
                  <span>{isDone ? 'Ulangi materi' : 'Pelajari'}</span>
                  <span aria-hidden="true">→</span>
                </button>

                {!user ? (
                  <span title="Masuk untuk membuka" className="text-[#94a3b8]">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="11" width="16" height="9" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  </span>
                ) : isDone ? (
                  <span className="rounded-full bg-[#eef7f2] px-2.5 py-0.5 text-[10px] font-extrabold text-[#176b4d]">
                    Selesai ✓
                  </span>
                ) : null}
              </div>
            </div>
          )
        })}

        <div className="flex flex-col justify-between rounded-2xl bg-[#0f3d2e] p-6 text-white">
          <div>
            <span className="inline-block rounded-full bg-[#f5c84c] px-3 py-1 text-[10px] font-black tracking-wider text-[#0f291e] uppercase">
              ECO POINTS
            </span>
            <h2 className="mt-4 text-2xl leading-tight font-extrabold">
              Belajar juga dapat poin.
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-emerald-100/85">
              Tuntaskan bacaan dan cek pemahaman untuk mendapatkan 30 poin per materi. Poin tampil di
              halaman pencapaian.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="mt-6 w-fit rounded-xl bg-[#f5c84c] px-4 py-2.5 text-xs font-extrabold text-[#0f291e] transition hover:bg-[#eab934]"
          >
            Lihat pencapaian
          </button>
        </div>
      </div>

      <p className="mt-6 text-xs text-[#64748b]">
        Pilih satu materi untuk memulai. Kamu bisa belajar sesuai ritmemu.
      </p>
    </div>
  )
}
