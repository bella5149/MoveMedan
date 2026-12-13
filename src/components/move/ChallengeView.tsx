'use client'

import React, { useMemo, useState } from 'react'
import { postActivity } from './api'
import type { ActivityEventItem, ChallengeItem, ChallengePeriod, MoveUser, MoveView } from './types'

interface ChallengeViewProps {
  user: MoveUser | null
  events: ActivityEventItem[]
  onNavigate: (view: MoveView) => void
  onRefreshActivity: () => Promise<void> | void
}

const CHALLENGES: ChallengeItem[] = [
  {
    id: 'c1',
    number: '01',
    title: 'Sehari Tanpa Kendaraan Pribadi',
    description:
      'Coba jalan kaki, bersepeda, atau naik bus untuk semua perjalanan hari ini.',
    period: 'Harian',
    targetLabel: 'Target: 1 hari tanpa kendaraan pribadi',
    currentProgress: 0,
    targetValue: 1,
    unitLabel: 'hari',
    points: 50,
    accent: 'mint',
    icon: 'bike',
  },
  {
    id: 'c2',
    number: '02',
    title: 'Coba Transportasi Umum',
    description:
      'Pilih satu tujuan yang biasa kamu datangi, lalu coba menjangkaunya dengan bus.',
    period: 'Harian',
    targetLabel: 'Target: 1 perjalanan naik bus',
    currentProgress: 0,
    targetValue: 1,
    unitLabel: 'perjalanan',
    points: 60,
    accent: 'cream',
    icon: 'bus',
  },
  {
    id: 'c3',
    number: '03',
    title: '3 Hari Naik Transportasi Umum',
    description:
      'Jadikan bus bagian dari rutinitas sekolah, kuliah, atau kerja dalam seminggu.',
    period: 'Mingguan',
    targetLabel: 'Target: naik bus pada 3 hari berbeda',
    currentProgress: 0,
    targetValue: 3,
    unitLabel: 'hari',
    points: 150,
    accent: 'mint',
    icon: 'clock',
  },
  {
    id: 'c4',
    number: '04',
    title: 'Kurangi Jejak Karbonmu',
    description:
      'Catat perjalanan dan bandingkan perkiraan emisi dengan bulan sebelumnya.',
    period: 'Bulanan',
    targetLabel: 'Target: pengurangan estimasi emisi 20%',
    currentProgress: 0,
    targetValue: 20,
    unitLabel: '%',
    points: 250,
    accent: 'cream',
    icon: 'leaf',
  },
]

const TABS: ('Semua' | ChallengePeriod)[] = ['Semua', 'Harian', 'Mingguan', 'Bulanan']

export function ChallengeView({ user, events, onNavigate, onRefreshActivity }: ChallengeViewProps) {
  const [filter, setFilter] = useState<'Semua' | ChallengePeriod>('Semua')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  const enrolledSlugs = useMemo(() => {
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

  async function handleJoin(ch: ChallengeItem) {
    setStatusMsg(null)
    if (!user) {
      onNavigate('login')
      return
    }
    setBusyId(ch.id)
    try {
      const res = await postActivity({
        action: 'enroll',
        slug: ch.id,
        title: ch.title,
      })
      if (!res.ok) {
        setStatusMsg(res.data?.error || 'Tidak dapat mengikuti tantangan saat ini.')
        return
      }
      setStatusMsg(`Kamu bergabung pada tantangan "${ch.title}".`)
      await onRefreshActivity()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
            TANTANGAN MOBILITAS
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-[#0f172a]">Langkah kecil, dampak nyata</h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Pilih tantangan untuk membangun kebiasaan baru. Selesaikan target dan kumpulkan Eco Points.
          </p>
        </div>

        {!user && (
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#334155] hover:border-[#176b4d] hover:text-[#176b4d]"
          >
            MASUK UNTUK MENYIMPAN PROGRES
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {TABS.map((tab) => {
          const active = filter === tab
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-[#176b4d] text-white'
                  : 'border border-[#e2e8df] bg-white text-[#475569] hover:text-[#176b4d]'
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {statusMsg && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {visibleChallenges.map((ch) => {
          const joined = enrolledSlugs.has(ch.id)
          const progressVal = joined ? Math.min(ch.targetValue, ch.currentProgress + 1) : ch.currentProgress
          const pct = Math.min(100, Math.round((progressVal / ch.targetValue) * 100))

          return (
            <div
              key={ch.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e2e8df] bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#eef4ee] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#176b4d]">
                    {ch.period.toUpperCase()}
                  </span>
                  <span className="rounded-md bg-[#fef6db] px-2.5 py-1 text-[10px] font-extrabold text-[#9a6700]">
                    +{ch.points} POIN
                  </span>
                </div>

                <div className="mt-4 flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-black ${
                      ch.accent === 'mint'
                        ? 'bg-[#e6f2ec] text-[#176b4d]'
                        : 'bg-[#f6efe2] text-[#9a6700]'
                    }`}
                  >
                    {ch.number}
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#0f172a]">{ch.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">{ch.description}</p>
                    <p className="mt-2.5 text-xs font-bold text-[#334155]">{ch.targetLabel}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef2ee]">
                    <div
                      className="h-full rounded-full bg-[#176b4d] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] font-semibold text-[#64748b]">
                    {progressVal} / {ch.targetValue} {ch.unitLabel}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  disabled={busyId === ch.id}
                  onClick={() => handleJoin(ch)}
                  className="inline-flex items-center justify-center rounded-xl bg-[#176b4d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#12563e] disabled:opacity-60"
                >
                  {busyId === ch.id
                    ? 'Memproses...'
                    : joined
                      ? 'Sudah Diikuti ✓'
                      : 'Ikuti Tantangan'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
