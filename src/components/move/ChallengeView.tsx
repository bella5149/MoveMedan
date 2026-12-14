'use client'

import React, { useMemo, useState } from 'react'
import { postActivity } from './api'
import type {
  ActivityEventItem,
  ChallengeItem,
  ChallengePeriod,
  MoveUser,
  MoveView,
} from './types'

interface ChallengeViewProps {
  user: MoveUser | null
  events: ActivityEventItem[]
  onNavigate: (view: MoveView) => void
  onRefreshActivity: () => Promise<void> | void
}

const CHALLENGES: ChallengeItem[] = [
  {
    id: 'seharian-tanpa-kendaraan-pribadi',
    number: '01',
    title: 'Sehari Tanpa Kendaraan Pribadi',
    description:
      'Coba jalan kaki, bersepeda, atau naik bus untuk semua perjalanan hari ini.',
    period: 'Harian',
    targetLabel: 'Target: 1 hari tanpa kendaraan pribadi',
    currentProgress: 0,
    targetValue: 1,
    unitLabel: '0 / 1 hari',
    points: 50,
    accent: 'mint',
    icon: 'bike',
  },
  {
    id: 'coba-transportasi-umum',
    number: '02',
    title: 'Coba Transportasi Umum',
    description:
      'Pilih satu tujuan yang biasa kamu datangi, lalu coba menjangkaunya dengan bus.',
    period: 'Harian',
    targetLabel: 'Target: 1 perjalanan naik bus',
    currentProgress: 0,
    targetValue: 1,
    unitLabel: '0 / 1 perjalanan',
    points: 60,
    accent: 'cream',
    icon: 'bus',
  },
  {
    id: '3-hari-naik-transportasi-umum',
    number: '03',
    title: '3 Hari Naik Transportasi Umum',
    description:
      'Jadikan bus bagian dari rutinitas sekolah, kuliah, atau kerja dalam seminggu.',
    period: 'Mingguan',
    targetLabel: 'Target: naik bus pada 3 hari berbeda',
    currentProgress: 0,
    targetValue: 3,
    unitLabel: '0 / 3 hari',
    points: 150,
    accent: 'mint',
    icon: 'clock',
  },
  {
    id: 'kurangi-jejak-karbonmu',
    number: '04',
    title: 'Kurangi Jejak Karbonmu',
    description:
      'Catat perjalanan dan bandingkan perkiraan emisi dengan bulan sebelumnya.',
    period: 'Bulanan',
    targetLabel: 'Target: pengurangan estimasi emisi 20%',
    currentProgress: 0,
    targetValue: 20,
    unitLabel: '0 / 20%',
    points: 250,
    accent: 'cream',
    icon: 'leaf',
  },
]

function ChallengeIcon({ icon }: { icon: ChallengeItem['icon'] }) {
  if (icon === 'bike') {
    return (
      <svg className="h-11 w-11 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="5.5" cy="17" r="3.5" />
        <circle cx="18.5" cy="17" r="3.5" />
        <path d="M12 17.5V14l-3-3 4-3 2 3h2" />
        <circle cx="14" cy="5.5" r="1.5" />
      </svg>
    )
  }
  if (icon === 'clock') {
    return (
      <svg className="h-11 w-11 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    )
  }
  if (icon === 'leaf') {
    return (
      <svg className="h-11 w-11 text-[#9a6b19]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    )
  }
  return (
    <svg className="h-11 w-11 text-[#9a6b19]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="4" y="4" width="16" height="13" rx="2.5" />
      <path d="M4 11h16M8 17v2.5M16 17v2.5" />
    </svg>
  )
}

export function ChallengeView({
  user,
  events,
  onNavigate,
  onRefreshActivity,
}: ChallengeViewProps) {
  const [filter, setFilter] = useState<'Semua' | ChallengePeriod>('Semua')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  const enrolledIds = useMemo(() => {
    return new Set(
      events
        .filter((ev) => ev.type === 'enroll' && ev.targetSlug)
        .map((ev) => ev.targetSlug as string),
    )
  }, [events])

  const visibleChallenges = useMemo(() => {
    if (filter === 'Semua') return CHALLENGES
    return CHALLENGES.filter((c) => c.period === filter)
  }, [filter])

  async function handleEnroll(item: ChallengeItem) {
    setStatusMsg(null)
    if (!user) {
      onNavigate('login')
      return
    }
    setBusyId(item.id)
    try {
      const res = await postActivity({
        action: 'enroll',
        slug: item.id,
      })
      if (!res.ok) {
        setStatusMsg(res.data?.error || 'Gagal mengikuti tantangan.')
        return
      }
      setStatusMsg(`Kamu bergabung pada tantangan "${item.title}" (+${item.points} poin target).`)
      await onRefreshActivity()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <div className="text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
        TANTANGAN MOBILITAS
      </div>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
        Langkah kecil, dampak nyata
      </h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Pilih tantangan untuk membangun kebiasaan baru. Selesaikan target dan kumpulkan Eco Points.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['Semua', 'Harian', 'Mingguan', 'Bulanan'] as const).map((tab) => {
            const active = filter === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[#176b4d] text-white'
                    : 'border border-[#e2e8df] bg-white text-[#475569] hover:border-[#176b4d]'
                }`}
              >
                {tab}
              </button>
            )
          })}
        </div>

        {!user && (
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="rounded-xl border border-[#d9e4dd] bg-white px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-[#64748b] uppercase transition hover:border-[#176b4d] hover:text-[#176b4d]"
          >
            MASUK UNTUK MENYIMPAN PROGRES
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {visibleChallenges.map((item) => {
          const joined = enrolledIds.has(item.id)
          const isBusy = busyId === item.id
          return (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-[28px] border border-[#e2e8df] bg-white p-4 sm:flex-row sm:items-stretch"
            >
              <div
                className={`flex min-h-[150px] flex-col justify-between rounded-2xl p-4 sm:w-40 sm:shrink-0 ${
                  item.accent === 'mint' ? 'bg-[#e6f2ec]' : 'bg-[#f6efe0]'
                }`}
              >
                <div className="flex flex-1 items-center justify-center">
                  <ChallengeIcon icon={item.icon} />
                </div>
                <div className="text-xs font-extrabold text-[#176b4d]">{item.number}</div>
              </div>

              <div className="flex flex-1 flex-col justify-between py-1 pr-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#eef7f2] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
                      {item.period}
                    </span>
                    <span className="text-xs font-extrabold text-[#176b4d]">
                      +{item.points} POIN
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-extrabold text-[#0f172a]">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-bold text-[#0f172a]">{item.targetLabel}</div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#eef2ec]">
                    <div
                      className="h-full rounded-full bg-[#176b4d]"
                      style={{ width: joined ? '35%' : '0%' }}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] text-[#64748b]">
                    {joined ? `Terdaftar · ${item.unitLabel}` : item.unitLabel}
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleEnroll(item)}
                    className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#176b4d] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#12563e] disabled:opacity-60"
                  >
                    {isBusy
                      ? 'Menyimpan...'
                      : joined
                        ? 'Diikuti ✓'
                        : 'Ikuti Tantangan'}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
