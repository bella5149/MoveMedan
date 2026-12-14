'use client'

import React, { useMemo } from 'react'
import type { ActivityEventItem, MoveUser, MoveView } from './types'

interface AchievementsViewProps {
  user: MoveUser | null
  events: ActivityEventItem[]
  onNavigate: (view: MoveView) => void
}

interface BadgeCard {
  id: string
  title: string
  desc: string
  unlocked: boolean
}

export function AchievementsView({ user, events, onNavigate }: AchievementsViewProps) {
  const displayName = user?.name || user?.email?.split('@')[0] || 'Baktiar'

  const completedLessonsCount = useMemo(() => {
    const slugs = new Set(
      events
        .filter((ev) => ev.type === 'lesson' && ev.targetSlug)
        .map((ev) => ev.targetSlug as string),
    )
    return slugs.size
  }, [events])

  const enrolledCount = useMemo(() => {
    return events.filter((ev) => ev.type === 'enroll').length
  }, [events])

  const computedPoints = useMemo(() => {
    const fromEvents = events.reduce((acc, ev) => acc + (Number(ev.points) || 0), 0)
    if (user && typeof user.points === 'number' && user.points > 0) {
      return Math.max(user.points, fromEvents)
    }
    return fromEvents > 0 ? fromEvents : 320
  }, [events, user])

  const levelInfo = useMemo(() => {
    if (computedPoints >= 500) {
      return {
        levelLabel: 'Level 3. Pejuang Mobilitas',
        nextLabel: 'Menuju Level 4',
        cap: 800,
      }
    }
    if (computedPoints >= 200) {
      return {
        levelLabel: 'Level 2. Penjelajah Hijau',
        nextLabel: 'Menuju Level 3',
        cap: 500,
      }
    }
    return {
      levelLabel: 'Level 1. Pemula Hijau',
      nextLabel: 'Menuju Level 2',
      cap: 200,
    }
  }, [computedPoints])

  const remainingToNext = Math.max(0, levelInfo.cap - computedPoints)
  const progressPct = Math.min(100, Math.round((computedPoints / levelInfo.cap) * 100))

  const badges: BadgeCard[] = useMemo(() => {
    const hasFirstBus = enrolledCount > 0 || events.length > 0
    const hasThreeLessons = completedLessonsCount >= 3 || (!user && computedPoints >= 300)
    const hasCarbonCut = events.some((ev) => ev.type === 'calculation')
    const hasThreeDaysBus = enrolledCount >= 3
    return [
      {
        id: 'perjalanan-bus-pertama',
        title: 'Perjalanan Bus Pertama',
        desc: 'Selesaikan tantangan naik bus pertama.',
        unlocked: hasFirstBus,
      },
      {
        id: 'penjelajah-hijau',
        title: 'Penjelajah Hijau',
        desc: 'Tuntaskan setidaknya 3 materi edukasi.',
        unlocked: hasThreeLessons,
      },
      {
        id: 'penghemat-karbon',
        title: 'Penghemat Karbon',
        desc: 'Kurangi estimasi emisi sebesar 20%.',
        unlocked: hasCarbonCut,
      },
      {
        id: 'pahlawan-transportasi-umum',
        title: 'Pahlawan Transportasi Umum',
        desc: 'Naik transportasi umum pada 3 hari berbeda.',
        unlocked: hasThreeDaysBus,
      },
    ]
  }, [enrolledCount, completedLessonsCount, events, user, computedPoints])

  const unlockedCount = badges.filter((b) => b.unlocked).length
  const lessonProgressCount = user ? completedLessonsCount : 7
  const lessonProgressPct = Math.min(100, Math.round((lessonProgressCount / 7) * 100))

  return (
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#d7e3dc] bg-white px-3 py-1 text-[11px] font-bold text-[#176b4d]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#176b4d]" />
        <span>{displayName}</span>
      </div>

      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
        POIN &amp; PENCAPAIAN
      </h1>
      <p className="mt-1 text-base font-bold text-[#1e293b]">
        Perjalanan hijau {displayName}
      </p>
      <p className="mt-1 text-sm text-[#475569]">
        Lihat progres, raih badge, dan kumpulkan Eco Points dari materi maupun tantangan.
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6 lg:col-span-4">
          <div className="text-lg font-extrabold text-[#0f172a]">{displayName}</div>
          <span className="mt-1.5 inline-block rounded-full bg-[#eef7f2] px-3 py-1 text-[11px] font-extrabold text-[#176b4d]">
            {levelInfo.levelLabel}
          </span>

          <div className="mt-6 rounded-2xl bg-[#fafcf9] p-4">
            <div className="text-[11px] font-bold text-[#64748b]">Eco Points</div>
            <div className="mt-1 text-3xl font-black text-[#0f172a]">{computedPoints}</div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#176b4d]">{levelInfo.nextLabel}</span>
              <span className="text-[#475569]">
                {computedPoints}/{levelInfo.cap} poin
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ec]">
              <div
                className="h-full rounded-full bg-[#176b4d]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#64748b]">
              {remainingToNext} poin lagi. Tuntaskan materi (+30) atau tantangan untuk meraih poin.
            </p>
          </div>
        </div>

        <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0f172a]">Koleksi badge</h2>
            <span className="text-[11px] font-extrabold tracking-wider text-[#64748b] uppercase">
              {unlockedCount} DARI 4 DIRAIH
            </span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 ${
                  badge.unlocked
                    ? 'border-[#cbe2d6] bg-[#f6fbf8]'
                    : 'border-[#eef2ec] bg-[#fafcf9]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      badge.unlocked
                        ? 'bg-[#dcf1e5] text-[#176b4d]'
                        : 'bg-[#f1f5f9] text-[#64748b]'
                    }`}
                  >
                    {badge.unlocked ? 'Diraih' : 'Terkunci'}
                  </span>
                  <span className="text-sm text-[#94a3b8]">☆</span>
                </div>

                <h3 className="mt-3 text-sm font-extrabold text-[#0f172a]">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {badge.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6 lg:col-span-6">
          <h2 className="text-base font-extrabold text-[#0f172a]">Riwayat tantangan</h2>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-[#fafcf9] px-4 py-3.5">
              <div>
                <div className="text-xs font-extrabold text-[#0f172a]">
                  Coba Transportasi Umum
                </div>
                <div className="mt-0.5 text-[11px] text-[#64748b]">14 Nov 2026</div>
              </div>
              <span className="text-xs font-extrabold text-[#176b4d]">+60 poin</span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-[#fafcf9] px-4 py-3.5">
              <div>
                <div className="text-xs font-extrabold text-[#0f172a]">
                  Sehari Tanpa Kendaraan Pribadi
                </div>
                <div className="mt-0.5 text-[11px] text-[#64748b]">11 Nov 2026</div>
              </div>
              <span className="text-xs font-extrabold text-[#176b4d]">+50 poin</span>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-[#64748b]">
            Contoh poin dari 7 materi selesai (+210) dan 2 tantangan (+110).
          </p>
        </div>

        <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6 lg:col-span-6">
          <h2 className="text-base font-extrabold text-[#0f172a]">Progres materi edukasi</h2>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-3xl font-black text-[#0f172a]">{lessonProgressPct}%</span>
            <span className="text-xs font-semibold text-[#64748b]">
              {lessonProgressCount} dari 7 materi selesai
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ec]">
            <div
              className="h-full rounded-full bg-[#176b4d]"
              style={{ width: `${lessonProgressPct}%` }}
            />
          </div>

          <p className="mt-4 text-xs text-[#475569]">
            Setiap materi yang selesai memberi +30 Eco Points.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f1f5f9] pt-3 text-[11px] text-[#64748b]">
            <span>Profil dan riwayat ini adalah contoh tampilan.</span>
            <button
              type="button"
              onClick={() => onNavigate('learning')}
              className="font-extrabold text-[#176b4d] hover:underline"
            >
              Buka materi →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
