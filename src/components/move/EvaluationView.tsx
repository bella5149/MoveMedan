'use client'

import React from 'react'

const MONTHLY_STATS = [
  { month: 'Jun', edu: 118, bus: 24 },
  { month: 'Jul', edu: 164, bus: 38 },
  { month: 'Agu', edu: 186, bus: 46 },
  { month: 'Sep', edu: 214, bus: 54 },
  { month: 'Okt', edu: 252, bus: 70 },
  { month: 'Nov', edu: 300, bus: 84 },
]

const KPI_CARDS = [
  { label: 'Pengguna ikut edukasi', value: '1.248', icon: 'users' as const },
  { label: 'Materi diselesaikan', value: '3.672', icon: 'book' as const },
  { label: 'Partisipasi tantangan', value: '864', icon: 'badge' as const },
  { label: 'Estimasi CO2 dihemat', value: '486 kg', icon: 'leaf' as const },
  { label: 'Pengguna mencoba bus', value: '312', icon: 'bus' as const },
]

function KpiIcon({ icon }: { icon: 'users' | 'book' | 'badge' | 'leaf' | 'bus' }) {
  if (icon === 'users') {
    return (
      <svg className="h-4 w-4 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  }
  if (icon === 'book') {
    return (
      <svg className="h-4 w-4 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
        <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
      </svg>
    )
  }
  if (icon === 'badge') {
    return (
      <svg className="h-4 w-4 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="8" r="5" />
        <path d="M8.5 12.5 7 21l5-3 5 3-1.5-8.5" />
      </svg>
    )
  }
  if (icon === 'leaf') {
    return (
      <svg className="h-4 w-4 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    )
  }
  return (
    <svg className="h-4 w-4 text-[#176b4d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="4" width="16" height="13" rx="2.5" />
      <path d="M4 11h16M8 17v2.5M16 17v2.5" />
    </svg>
  )
}

export function EvaluationView() {
  const maxVal = 320

  return (
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <div className="text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
        EVALUASI &amp; DAMPAK
      </div>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
        Mengukur perubahan mobilitas
      </h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Dari pengetahuan ke tindakan: pantau bagaimana warga Medan mulai mencoba transportasi umum.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {KPI_CARDS.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#e2e8df] bg-white p-5"
          >
            <KpiIcon icon={card.icon} />
            <div className="mt-3 text-2xl font-black tracking-tight text-[#0f172a]">
              {card.value}
            </div>
            <div className="mt-1 text-xs font-medium text-[#64748b]">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#0f172a]">
                Perkembangan bulanan
              </h2>
              <p className="mt-0.5 text-xs text-[#64748b]">
                Jumlah pengguna unik per bulan pada masing-masing indikator.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-[#334155]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#176b4d]" />
                Mengikuti edukasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#96ccb2]" />
                Mencoba bus
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-[36px_1fr] gap-3">
            <div className="flex h-52 flex-col justify-between text-[11px] font-medium text-[#64748b]">
              <span>320</span>
              <span>240</span>
              <span>160</span>
              <span>80</span>
              <span>0</span>
            </div>

            <div className="relative flex h-52 items-end justify-around border-b border-[#e5ece5] px-2">
              {MONTHLY_STATS.map((item) => {
                const eduHeight = Math.max(6, Math.round((item.edu / maxVal) * 100))
                const busHeight = Math.max(4, Math.round((item.bus / maxVal) * 100))
                return (
                  <div
                    key={item.month}
                    className="flex h-full flex-col items-center justify-end"
                  >
                    <div className="flex h-44 items-end gap-1.5">
                      <div
                        className="w-5 rounded-t-md bg-[#176b4d]"
                        style={{ height: `${eduHeight}%` }}
                        title={`${item.month} - Mengikuti edukasi: ${item.edu}`}
                      />
                      <div
                        className="w-5 rounded-t-md bg-[#96ccb2]"
                        style={{ height: `${busHeight}%` }}
                        title={`${item.month} - Mencoba bus: ${item.bus}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            <div />
            <div className="flex justify-around px-2 pt-1 text-xs font-medium text-[#64748b]">
              {MONTHLY_STATS.map((item) => (
                <span key={item.month}>{item.month}</span>
              ))}
            </div>
          </div>

          <p className="mt-4 text-[11px] text-[#64748b]">
            Periode simulasi: Juni-November 2026.
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[28px] bg-[#0f3d2e] p-6 text-white lg:col-span-4">
          <div>
            <span className="inline-block rounded-full bg-[#f5c84c] px-3 py-1 text-[10px] font-black tracking-wider text-[#0f291e] uppercase">
              DARI BELAJAR KE AKSI
            </span>

            <div className="mt-4 text-4xl font-black tracking-tight">1 dari 4</div>
            <div className="mt-1 text-base font-bold text-white">
              peserta edukasi mencoba bus
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-emerald-100/85">
              Dalam skenario ini, 312 dari 1.248 peserta menyatakan telah mencoba naik bus.
            </p>
          </div>

          <div className="mt-6 border-t border-white/15 pt-5">
            <h3 className="text-sm font-extrabold text-white">Cara membaca estimasi CO2</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/80">
              Selisih emisi moda awal dan bus dikalikan jarak perjalanan yang dilaporkan. Angka
              ini bukan hasil pengukuran lapangan.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
