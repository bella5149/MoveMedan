'use client'

import React from 'react'
import type { ActivityEventItem, MoveUser, MoveView } from './types'

interface AchievementsViewProps {
  user: MoveUser | null
  events: ActivityEventItem[]
  onNavigate: (view: MoveView) => void
}

export function AchievementsView({ user, events, onNavigate }: AchievementsViewProps) {
  const completedLessons = events.filter((e) => e.type === 'lesson')
  const joinedChallenges = events.filter((e) => e.type === 'enroll')

  const totalPoints =
    typeof user?.points === 'number' && user.points > 0
      ? user.points
      : events.reduce((acc, ev) => acc + (typeof ev.points === 'number' ? ev.points : 0), 0)

  const levelGoal = 500
  const progressPct = Math.min(100, Math.round((totalPoints / levelGoal) * 100))
  const remaining = Math.max(0, levelGoal - totalPoints)

  const badges = [
    {
      title: 'Perjalanan Bus Pertama',
      desc: 'Selesaikan tantangan naik bus pertama.',
      unlocked: joinedChallenges.length >= 1,
    },
    {
      title: 'Penjelajah Hijau',
      desc: 'Tuntaskan setidaknya 3 materi edukasi.',
      unlocked: completedLessons.length >= 3,
    },
    {
      title: 'Penghemat Karbon',
      desc: 'Kurangi estimasi emisi sebesar 20%.',
      unlocked: totalPoints >= 200,
    },
    {
      title: 'Pahlawan Transportasi Umum',
      desc: 'Naik transportasi umum pada 3 hari berbeda.',
      unlocked: completedLessons.length >= 5,
    },
  ]

  const unlockedCount = badges.filter((b) => b.unlocked).length

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        <div className="rounded-3xl border border-[#e2e8df] bg-white p-8 text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
            POIN &amp; PENCAPAIAN
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0f172a]">
            Masuk untuk melihat progres &amp; Eco Points kamu
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Simpan progres materi 01–07, ikuti tantangan mobilitas, dan kumpulkan badge.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="rounded-xl bg-[#176b4d] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#12563e]"
            >
              Masuk ke Akun
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="rounded-xl border border-[#cbd5e1] px-5 py-2.5 text-xs font-bold text-[#1e293b] hover:bg-[#f6f8f5]"
            >
              Daftar Akun
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
        POIN &amp; PENCAPAIAN
      </div>
      <h1 className="mt-1 text-3xl font-extrabold text-[#0f172a]">
        Perjalanan hijau {user.name || 'Kamu'}
      </h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Lihat progres, raih badge, dan kumpulkan Eco Points dari materi maupun tantangan.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#e2e8df] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-base font-extrabold text-[#0f172a]">{user.name || user.email}</div>
              <div className="text-xs font-semibold text-[#176b4d]">Level 2 · Penjelajah Hijau</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold uppercase text-[#64748b]">Eco Points</div>
              <div className="text-2xl font-black text-[#176b4d]">{totalPoints}</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs font-bold text-[#334155]">
              <span>Menuju Level 3</span>
              <span>
                {totalPoints}/{levelGoal} poin
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ee]">
              <div
                className="h-full rounded-full bg-[#176b4d] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[#64748b]">
              {remaining} poin lagi. Tuntaskan materi (+30) atau tantangan untuk meraih poin.
            </p>
          </div>

          <div className="mt-6 border-t border-[#edf2eb] pt-4">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#334155]">
              Progres materi edukasi
            </h2>
            <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#0f172a]">
              <span>{completedLessons.length} dari 7 materi selesai</span>
              <span className="text-[#176b4d]">
                {Math.min(100, Math.round((completedLessons.length / 7) * 100))}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#64748b]">
              Setiap materi yang selesai memberi +30 Eco Points.
            </p>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-[#e2e8df] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0f172a]">Koleksi badge</h2>
              <span className="text-xs font-bold text-[#176b4d]">
                {unlockedCount} DARI 4 DIRAIH
              </span>
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              {badges.map((b) => (
                <div
                  key={b.title}
                  className={`rounded-2xl border p-4 ${
                    b.unlocked
                      ? 'border-[#cbe2d6] bg-[#f4fbf7]'
                      : 'border-[#edf2eb] bg-[#fafcf9]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0f172a]">{b.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        b.unlocked
                          ? 'bg-[#176b4d] text-white'
                          : 'bg-[#e2e8df] text-[#475569]'
                      }`}
                    >
                      {b.unlocked ? 'Diraih' : 'Terkunci'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#475569]">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e2e8df] bg-white p-6">
            <h2 className="text-sm font-extrabold text-[#0f172a]">Riwayat aktivitas &amp; tantangan</h2>
            {events.length === 0 ? (
              <p className="mt-2 text-xs text-[#64748b]">
                Belum ada aktivitas tercatat. Mulai dari materi edukasi atau tantangan mobilitas.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#edf2eb]">
                {events.slice(0, 8).map((ev) => (
                  <li key={ev.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-bold text-[#0f172a]">
                        {ev.title || ev.targetSlug || ev.type}
                      </span>
                      <span className="ml-2 text-[11px] text-[#64748b]">{ev.type}</span>
                    </div>
                    {typeof ev.points === 'number' && ev.points > 0 && (
                      <span className="rounded-md bg-[#fef6db] px-2 py-0.5 text-[11px] font-bold text-[#9a6700]">
                        +{ev.points} poin
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
