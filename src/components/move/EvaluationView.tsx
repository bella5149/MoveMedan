'use client'

import React from 'react'

const STATS = [
  { label: 'Pengguna ikut edukasi', value: '1.248' },
  { label: 'Materi diselesaikan', value: '3.672' },
  { label: 'Partisipasi tantangan', value: '864' },
  { label: 'Estimasi CO2 dihemat', value: '486 kg' },
  { label: 'Pengguna mencoba bus', value: '312' },
]

const MONTHLY = [
  { month: 'Jun', edu: 85, bus: 22 },
  { month: 'Jul', edu: 145, bus: 36 },
  { month: 'Agu', edu: 210, bus: 52 },
  { month: 'Sep', edu: 255, bus: 64 },
  { month: 'Okt', edu: 285, bus: 72 },
  { month: 'Nov', edu: 318, bus: 66 },
]

export function EvaluationView() {
  const maxVal = 340

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
        EVALUASI &amp; DAMPAK
      </div>
      <h1 className="mt-1 text-3xl font-extrabold text-[#0f172a]">Mengukur perubahan mobilitas</h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Dari pengetahuan ke tindakan: pantau bagaimana warga Medan mulai mencoba transportasi umum.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {STATS.map((item) => (
          <div key={item.label} className="rounded-2xl border border-[#e2e8df] bg-white p-4">
            <div className="text-2xl font-black text-[#0f172a]">{item.value}</div>
            <div className="mt-1 text-xs font-medium text-[#475569]">{item.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#e2e8df] bg-white p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#0f172a]">Perkembangan bulanan</h2>
              <p className="text-xs text-[#64748b]">
                Jumlah pengguna unik per bulan pada masing-masing indikator.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#176b4d]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#176b4d]" />
                Mengikuti edukasi
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#475569]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#94a3b8]" />
                Mencoba bus
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-3 border-b border-[#edf2eb] pb-3">
            {MONTHLY.map((m) => {
              const eduPct = Math.round((m.edu / maxVal) * 100)
              const busPct = Math.round((m.bus / maxVal) * 100)
              return (
                <div key={m.month} className="flex flex-1 flex-col items-center">
                  <div className="flex h-40 w-full items-end justify-center gap-1.5">
                    <div
                      className="w-4 rounded-t-md bg-[#176b4d]"
                      style={{ height: `${eduPct}%` }}
                      title={`Mengikuti edukasi: ${m.edu}`}
                    />
                    <div
                      className="w-4 rounded-t-md bg-[#94a3b8]"
                      style={{ height: `${busPct}%` }}
                      title={`Mencoba bus: ${m.bus}`}
                    />
                  </div>
                  <span className="mt-2 text-xs font-bold text-[#475569]">{m.month}</span>
                </div>
              )
            })}
          </div>

          <p className="mt-3 text-[11px] text-[#64748b]">
            Periode simulasi: Juni–November 2026.
          </p>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#e2e8df] bg-white p-6">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#176b4d]">
              DARI BELAJAR KE AKSI
            </div>
            <div className="mt-2 text-2xl font-black text-[#0f172a]">
              1 dari 4 peserta edukasi mencoba bus
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              Dalam skenario ini, 312 dari 1.248 peserta menyatakan telah mencoba naik bus.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e2e8df] bg-white p-6">
            <h2 className="text-sm font-extrabold text-[#0f172a]">Cara membaca estimasi CO2</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              Selisih emisi moda awal dan bus dikalikan jarak perjalanan yang dilaporkan. Angka ini
              bukan hasil pengukuran lapangan.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
