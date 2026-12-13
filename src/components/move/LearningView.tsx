'use client'

import React, { useState } from 'react'
import { postActivity } from './api'
import type { ActivityEventItem, LearningModuleItem, MoveUser, MoveView } from './types'

interface LearningViewProps {
  user: MoveUser | null
  events: ActivityEventItem[]
  onNavigate: (view: MoveView) => void
  onRefreshActivity: () => Promise<void> | void
}

const MODULES: LearningModuleItem[] = [
  {
    id: 'm1',
    code: '01',
    slug: 'mengenal-transportasi-umum-di-medan',
    title: 'Mengenal transportasi umum di Medan',
    summary: 'Kenali pilihan moda, titik perpindahan, dan cara memilih moda yang sesuai.',
    minutes: 5,
    points: 30,
    accent: 'mint',
    icon: 'bus',
    steps: [
      {
        number: '01',
        title: 'Mulai dari tujuan',
        body: 'Tentukan lokasi rumah, sekolah, kampus, atau kantor. Periksa jarak berjalan kaki ke halte terdekat di kedua ujung perjalanan.',
      },
      {
        number: '02',
        title: 'Kenali pilihan moda',
        body: 'Gunakan bus kota seperti Bus Listrik Medan untuk perjalanan yang terhubung koridor. Angkot atau kereta bisa melengkapi perjalanan sesuai lokasi dan jadwal.',
      },
      {
        number: '03',
        title: 'Bandingkan perjalanan lengkap',
        body: 'Pertimbangkan waktu berjalan, menunggu, dan berpindah moda, bukan hanya waktu di kendaraan. Siapkan pilihan cadangan bila layanan berubah.',
      },
    ],
    question: 'Apa yang sebaiknya dibandingkan saat memilih moda?',
    answerHint: 'Total waktu perjalanan dan akses ke halte.',
    options: [
      'Total waktu perjalanan dan akses ke halte',
      'Warna bodi kendaraan saja',
      'Jumlah klakson saat macet',
    ],
    correctIndex: 0,
  },
  {
    id: 'm2',
    code: '02',
    slug: 'pengenalan-trans-metro-deli',
    title: 'Pengenalan Trans Metro Deli',
    summary: 'Pahami layanan Bus Listrik Medan dan lima koridor utamanya.',
    minutes: 6,
    points: 30,
    accent: 'cream',
    icon: 'bus',
    steps: [
      {
        number: '01',
        title: 'Kenali nama layanannya',
        body: 'Trans Metro Deli adalah nama yang dikenal warga. Rujukan rute K1-K5 pada desain ini memakai daftar Bus Listrik Medan.',
      },
      {
        number: '02',
        title: 'Kenali lima koridor',
        body: 'K1 menghubungkan Amplas dan Pinang Baris; K2 J City dan Plaza Medan Fair; K3 Belawan, K4 Pasar Induk, dan K5 Bandar Khalipah terhubung dengan Lapangan Merdeka.',
      },
      {
        number: '03',
        title: 'Gunakan titik perpindahan',
        body: 'Ketika berpindah di Lapangan Merdeka, periksa nama halte, arah bus berikutnya, dan sisi jalan sebelum melanjutkan.',
      },
    ],
    question: 'Di mana kamu bisa berpindah antara K3 dan K5?',
    answerHint: 'Lapangan Merdeka.',
    options: ['Lapangan Merdeka', 'Terminal Ikan Paus', 'Pasar Induk'],
    correctIndex: 0,
  },
  {
    id: 'm3',
    code: '03',
    slug: 'mengenal-rute-dan-lokasi-halte',
    title: 'Mengenal rute dan lokasi halte',
    summary: 'Baca kode koridor, bedakan arah tujuan, dan temukan halte terdekat.',
    minutes: 7,
    points: 30,
    accent: 'sage',
    icon: 'pin',
    steps: [
      {
        number: '01',
        title: 'Temukan halte asal dan tujuan',
        body: 'Cari nama lokasi di daftar halte. Jika satu halte memiliki akhiran 1 atau 2, periksa posisi dan arah pada daftar sebelum memilih.',
      },
      {
        number: '02',
        title: 'Cocokkan arah perjalanan',
        body: 'Nama koridor saja tidak cukup. K1 arah Amplas dan K1 arah Pinang Baris memiliki susunan halte berbeda.',
      },
      {
        number: '03',
        title: 'Siapkan titik turun',
        body: 'Catat satu halte sebelum tujuanmu agar siap turun. Jika perlu pindah bus, cek sambungan pada peta dan daftar arah.',
      },
    ],
    question: 'Apakah kode K1 saja cukup untuk memilih bus?',
    answerHint: 'Tidak. Cocokkan juga arah terminal tujuan.',
    options: [
      'Tidak. Cocokkan juga arah terminal tujuan',
      'Ya, semua arah sama saja',
      'Ya, selama warnanya hijau',
    ],
    correctIndex: 0,
  },
  {
    id: 'm4',
    code: '04',
    slug: 'cara-menggunakan-trans-metro-deli',
    title: 'Cara menggunakan Trans Metro Deli',
    summary: 'Siapkan metode pembayaran dan ketahui langkah naik serta turun.',
    minutes: 6,
    points: 30,
    accent: 'sand',
    icon: 'book',
    steps: [
      {
        number: '01',
        title: 'Tunggu di halte yang tepat',
        body: 'Pastikan halte sesuai dengan arah tujuan. Berdiri di area tunggu dan biarkan penumpang turun sebelum naik.',
      },
      {
        number: '02',
        title: 'Siapkan cara bayar',
        body: 'Siapkan kartu uang elektronik atau QRIS. Konfirmasi tarif dan ketentuan terkini di halte atau kepada petugas.',
      },
      {
        number: '03',
        title: 'Bersiap turun',
        body: 'Perhatikan pengumuman atau tanda lokasi. Bergerak ke arah pintu saat aman, lalu keluar dengan tertib ketika bus berhenti.',
      },
    ],
    question: 'Kapan kamu naik ke bus?',
    answerHint: 'Setelah bus berhenti dan penumpang selesai turun.',
    options: [
      'Setelah bus berhenti dan penumpang selesai turun',
      'Saat bus masih melaju kencang',
      'Sebelum penumpang di dalam sempat turun',
    ],
    correctIndex: 0,
  },
  {
    id: 'm5',
    code: '05',
    slug: 'panduan-perjalanan-pertama',
    title: 'Panduan perjalanan pertama',
    summary: 'Rencanakan perjalanan dari titik awal sampai tujuan, langkah demi langkah.',
    minutes: 8,
    points: 30,
    accent: 'mint',
    icon: 'pin',
    steps: [
      {
        number: '01',
        title: 'Sebelum berangkat',
        body: 'Buka K1 arah Terminal Pinang Baris. Pastikan Terminal Amplas adalah halte awal dan Lapangan Merdeka tercantum dalam urutan arah itu.',
      },
      {
        number: '02',
        title: 'Saat naik bus',
        body: 'Antre di area tunggu Terminal Amplas, cek papan arah, lalu siapkan kartu uang elektronik atau QRIS. Tanyakan ke petugas bila ragu.',
      },
      {
        number: '03',
        title: 'Menjelang turun',
        body: 'Setelah Kesawan, bersiaplah turun di Lapangan Merdeka. Bila akan melanjutkan perjalanan, cek lokasi halte sambungan sebelum menyeberang.',
      },
    ],
    question: 'Dari Amplas ke Lapangan Merdeka, pilih K1 arah mana?',
    answerHint: 'Arah Terminal Pinang Baris.',
    options: ['Arah Terminal Pinang Baris', 'Arah Pasar Belawan', 'Arah J City'],
    correctIndex: 0,
  },
  {
    id: 'm6',
    code: '06',
    slug: 'etika-menggunakan-transportasi-umum',
    title: 'Etika menggunakan transportasi umum',
    summary: 'Antre, beri ruang saat penumpang turun, dan utamakan kursi prioritas.',
    minutes: 4,
    points: 30,
    accent: 'cream',
    icon: 'badge',
    steps: [
      {
        number: '01',
        title: 'Antre secara tertib',
        body: 'Berdiri di area tunggu, hindari menghalangi pintu, dan beri ruang bagi penumpang yang turun sebelum naik.',
      },
      {
        number: '02',
        title: 'Hormati kebutuhan penumpang',
        body: 'Utamakan kursi prioritas untuk lansia, ibu hamil, penyandang disabilitas, dan penumpang yang membutuhkannya.',
      },
      {
        number: '03',
        title: 'Jaga ruang bersama',
        body: 'Simpan barang agar tidak menghalangi lorong, gunakan volume suara rendah, dan bawa pulang sampahmu.',
      },
    ],
    question: 'Apa yang dilakukan jika kamu duduk di kursi prioritas dan ada yang membutuhkan?',
    answerHint: 'Tawarkan kursimu.',
    options: ['Tawarkan kursimu', 'Pura-pura tidur', 'Memalingkan wajah'],
    correctIndex: 0,
  },
  {
    id: 'm7',
    code: '07',
    slug: 'manfaat-transportasi-umum-bagi-lingkungan',
    title: 'Manfaat transportasi umum bagi lingkungan',
    summary: 'Pelajari kaitan penggunaan kendaraan pribadi, kemacetan, dan emisi CO2.',
    minutes: 5,
    points: 30,
    accent: 'mint',
    icon: 'leaf',
    steps: [
      {
        number: '01',
        title: 'Berbagi ruang jalan',
        body: 'Satu bus dapat membawa banyak penumpang. Ketika orang beralih dari kendaraan pribadi, kebutuhan ruang jalan per orang berkurang.',
      },
      {
        number: '02',
        title: 'Pahami emisi per penumpang',
        body: 'Emisi per penumpang dipengaruhi sumber energi, jarak, dan banyaknya orang dalam kendaraan. Bus listrik tidak menghasilkan emisi knalpot saat beroperasi.',
      },
      {
        number: '03',
        title: 'Coba satu perubahan terukur',
        body: 'Bandingkan perjalanan yang sama di kalkulator, lalu coba mengganti satu perjalanan kendaraan pribadi dengan bus. Catat pengalamanmu.',
      },
    ],
    question: 'Mengapa tingkat keterisian bus memengaruhi emisi per penumpang?',
    answerHint: 'Emisi perjalanan dibagi ke lebih banyak penumpang.',
    options: [
      'Emisi perjalanan dibagi ke lebih banyak penumpang',
      'Karena mesin bus mengecil otomatis',
      'Karena jarak tempuh menjadi nol',
    ],
    correctIndex: 0,
  },
]

const HEADER_TINTS: Record<LearningModuleItem['accent'], string> = {
  mint: 'bg-[#e6f2ec]',
  cream: 'bg-[#f6efe2]',
  sage: 'bg-[#e9f2e4]',
  sand: 'bg-[#f4ece2]',
}

export function LearningView({ user, events, onNavigate, onRefreshActivity }: LearningViewProps) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<number>(0)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  const completedSlugs = new Set(
    events.filter((ev) => ev.type === 'lesson' && ev.targetSlug).map((ev) => ev.targetSlug as string),
  )

  const activeModule = MODULES.find((m) => m.slug === selectedSlug) || null

  async function handleCompleteLesson(mod: LearningModuleItem) {
    setFeedback(null)
    if (!user) {
      onNavigate('login')
      return
    }
    setSubmitting(true)
    try {
      const res = await postActivity({
        action: 'lesson',
        slug: mod.slug,
        answerIndex: selectedOption,
      })
      if (!res.ok) {
        setFeedback({
          ok: false,
          text: res.data?.error || 'Jawaban belum tepat atau materi sudah pernah diselesaikan.',
        })
        return
      }
      setFeedback({
        ok: true,
        text: `Materi selesai! Kamu mendapatkan +${mod.points} Eco Points.`,
      })
      await onRefreshActivity()
    } finally {
      setSubmitting(false)
    }
  }

  if (activeModule) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setSelectedSlug(null)
            setFeedback(null)
            setSelectedOption(0)
          }}
          className="text-xs font-bold text-[#176b4d] hover:underline"
        >
          ← Kembali ke Mobility Learning
        </button>

        <div className="mt-4 rounded-3xl border border-[#e2e8df] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[#176b4d]">
            <span>
              MATERI {activeModule.code}/07 · {activeModule.minutes} MENIT
            </span>
            <span>MOBILITY LEARNING · MEDAN, SUMATERA UTARA</span>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold text-[#0f172a] sm:text-3xl">
            {activeModule.title}
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">{activeModule.summary}</p>

          <div className="mt-6 space-y-4">
            {activeModule.steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-[#edf2eb] bg-[#fafcf9] p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#176b4d] text-xs font-extrabold text-white">
                    {step.number}
                  </span>
                  <h2 className="text-sm font-bold text-[#0f172a]">{step.title}</h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-[#dce7de] bg-[#f4f9f6] p-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#176b4d]">
              CEK PEMAHAMAN
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#0f172a]">{activeModule.question}</p>

            {activeModule.options && (
              <div className="mt-3 space-y-2">
                {activeModule.options.map((opt, idx) => (
                  <label
                    key={opt}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                      selectedOption === idx
                        ? 'border-[#176b4d] bg-white text-[#0f172a]'
                        : 'border-[#e2e8df] bg-white/70 text-[#475569]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`quiz-${activeModule.slug}`}
                      checked={selectedOption === idx}
                      onChange={() => setSelectedOption(idx)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}

            <p className="mt-2.5 text-[11px] text-[#64748b]">
              Panduan jawaban: {activeModule.answerHint}
            </p>
          </div>

          {feedback && (
            <div
              role={feedback.ok ? 'status' : 'alert'}
              className={`mt-4 rounded-xl px-4 py-3 text-xs font-semibold ${
                feedback.ok
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#edf2eb] pt-5">
            <div className="text-xs text-[#475569]">
              Hadiah penyelesaian: <strong className="text-[#176b4d]">+{activeModule.points} Eco Points</strong>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleCompleteLesson(activeModule)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#176b4d] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#12563e] disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Menyimpan...'
                  : completedSlugs.has(activeModule.slug)
                    ? 'Sudah Selesai ✓'
                    : 'Tandai Selesai ✓'}
              </span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
        PUSAT PEMBELAJARAN
      </div>
      <h1 className="mt-1 text-3xl font-extrabold text-[#0f172a]">Belajar naik transportasi umum</h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Materi singkat untuk pelajar, mahasiswa, dan pekerja di Kota Medan.
      </p>

      {!user && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce6dd] bg-white px-5 py-3.5">
          <span className="text-xs font-medium text-[#334155]">
            Masuk untuk membuka materi, menyimpan progres, dan mengumpulkan Eco Points.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="rounded-lg bg-[#176b4d] px-4 py-2 text-xs font-bold text-white hover:bg-[#12563e]"
          >
            Masuk untuk belajar
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((mod) => {
          const done = completedSlugs.has(mod.slug)
          return (
            <div
              key={mod.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8df] bg-white"
            >
              <div>
                <div
                  className={`flex items-center justify-between px-4 py-3 text-xs font-bold ${HEADER_TINTS[mod.accent]}`}
                >
                  <span className="font-mono text-[#176b4d]">{mod.code}</span>
                  <span className="text-[#475569]">
                    {mod.minutes} mnt · +{mod.points} poin
                  </span>
                </div>
                <div className="p-4">
                  <h2 className="text-sm font-extrabold text-[#0f172a]">{mod.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{mod.summary}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#f1f5f2] px-4 py-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSlug(mod.slug)
                    setFeedback(null)
                    setSelectedOption(0)
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#176b4d] hover:underline"
                >
                  <span>Pelajari</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span className="text-xs text-[#64748b]">{done ? '✓' : '🔒'}</span>
              </div>
            </div>
          )
        })}

        <div className="flex flex-col justify-between rounded-2xl bg-[#0f3d2e] p-5 text-white">
          <div>
            <span className="inline-block rounded-md bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              ECO POINTS
            </span>
            <h2 className="mt-3 text-lg font-extrabold">Belajar juga dapat poin.</h2>
            <p className="mt-2 text-xs leading-relaxed text-emerald-100/90">
              Tuntaskan bacaan dan cek pemahaman untuk mendapatkan 30 poin per materi. Poin tampil di
              halaman pencapaian.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="mt-5 inline-flex w-fit items-center justify-center rounded-xl bg-[#f5c84c] px-4 py-2 text-xs font-extrabold text-[#0f291e] hover:bg-[#eab934]"
          >
            Lihat pencapaian
          </button>
        </div>
      </div>
    </div>
  )
}
