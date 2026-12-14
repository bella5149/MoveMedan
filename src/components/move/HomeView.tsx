'use client'

import React from 'react'
import type { MoveView } from './types'

interface HomeViewProps {
  onNavigate: (view: MoveView) => void
}

function MedanHeroIllustration() {
  return (
    <div className="relative h-full min-h-[300px] w-full overflow-hidden bg-[#d8e6dc] lg:min-h-[390px]">
      <div className="absolute top-4 left-4 z-10 rounded-full border border-[#c8d8cd] bg-white/95 px-3 py-1 text-[10px] font-extrabold tracking-wider text-[#1e293b] uppercase">
        TRANS METRO DELI
      </div>

      <svg
        viewBox="0 0 680 440"
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        role="img"
        aria-label="Ilustrasi bus Trans Metro Deli di Kota Medan"
      >
        <rect width="680" height="440" fill="#d9e7dd" />
        <circle cx="520" cy="76" r="34" fill="#f3d58d" opacity="0.9" />

        <path
          d="M84 74 Q98 54 122 61 Q138 47 160 58 Q177 65 173 80 L76 80 Q70 76 84 74 Z"
          fill="#edf4ef"
        />
        <path
          d="M350 54 Q362 39 382 45 Q395 35 412 44 Q425 49 422 61 L344 61 Z"
          fill="#edf4ef"
        />

        <rect x="28" y="142" width="102" height="162" rx="6" fill="#e8c8a0" />
        <rect x="44" y="162" width="16" height="22" rx="3" fill="#b98f63" />
        <rect x="71" y="162" width="16" height="22" rx="3" fill="#b98f63" />
        <rect x="98" y="162" width="16" height="22" rx="3" fill="#b98f63" />

        <path d="M156 304 V180 Q196 128 236 180 V304 Z" fill="#e2d5c1" />
        <path d="M173 156 Q196 114 219 156 Z" fill="#5e937c" />
        <rect x="194" y="103" width="4" height="16" fill="#5e937c" />
        <rect x="246" y="124" width="18" height="180" rx="4" fill="#d5c6b0" />
        <path d="M246 124 L255 98 L264 124 Z" fill="#5e937c" />

        <rect x="405" y="150" width="114" height="154" rx="6" fill="#e7d6be" />
        <rect x="423" y="170" width="18" height="20" rx="2" fill="#b79b78" />
        <rect x="453" y="170" width="18" height="20" rx="2" fill="#b79b78" />
        <rect x="483" y="170" width="18" height="20" rx="2" fill="#b79b78" />

        <rect x="536" y="170" width="104" height="134" rx="6" fill="#d9cbb8" />

        <rect x="308" y="224" width="7" height="80" fill="#7c6348" />
        <circle cx="311" cy="206" r="28" fill="#6ca384" />
        <circle cx="292" cy="216" r="20" fill="#588f71" />
        <circle cx="331" cy="216" r="20" fill="#588f71" />

        <path d="M604 304 Q610 222 622 158" stroke="#856a4d" strokeWidth="6" fill="none" />
        <path d="M622 158 Q592 146 574 166" stroke="#578c6f" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M622 158 Q606 134 586 138" stroke="#6ca384" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M622 158 Q644 136 660 150" stroke="#578c6f" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M622 158 Q652 154 664 174" stroke="#6ca384" strokeWidth="6" strokeLinecap="round" fill="none" />

        <rect x="0" y="300" width="680" height="24" fill="#c7d5cb" />
        <rect x="0" y="324" width="680" height="116" fill="#9fb2a6" />
        <line
          x1="24"
          y1="378"
          x2="656"
          y2="378"
          stroke="#e7efe9"
          strokeWidth="4"
          strokeDasharray="18 14"
        />

        <g transform="translate(86, 286)">
          <circle cx="6" cy="14" r="4" fill="#334155" />
          <circle cx="22" cy="14" r="4" fill="#334155" />
          <path d="M2 12 L5 5 L18 5 L23 12 Z" fill="#64748b" />
        </g>
        <g transform="translate(520, 288)">
          <circle cx="6" cy="12" r="3.5" fill="#334155" />
          <circle cx="22" cy="12" r="3.5" fill="#334155" />
          <path d="M0 10 L7 4 L21 4 L27 10 Z" fill="#7c8f84" />
        </g>

        <g transform="translate(154, 188)">
          <ellipse cx="188" cy="162" rx="164" ry="14" fill="#6a7d72" opacity="0.45" />

          <rect x="24" y="16" width="332" height="130" rx="22" fill="#e9f1ec" stroke="#b9ccc0" strokeWidth="2" />
          <rect x="24" y="80" width="332" height="38" fill="#176b4d" />
          <rect x="24" y="118" width="332" height="14" fill="#0f3d2e" />

          <rect x="290" y="30" width="54" height="42" rx="8" fill="#294842" />
          <rect x="228" y="30" width="52" height="42" rx="6" fill="#294842" />
          <rect x="166" y="30" width="52" height="42" rx="6" fill="#294842" />
          <rect x="104" y="30" width="52" height="42" rx="6" fill="#294842" />
          <rect x="42" y="30" width="52" height="42" rx="8" fill="#294842" />

          <rect x="346" y="92" width="12" height="16" rx="4" fill="#f5c84c" />
          <rect x="20" y="92" width="10" height="16" rx="3" fill="#f5c84c" />

          <circle cx="98" cy="146" r="25" fill="#1e293b" />
          <circle cx="98" cy="146" r="11" fill="#cbd5e1" />
          <circle cx="294" cy="146" r="25" fill="#1e293b" />
          <circle cx="294" cy="146" r="11" fill="#cbd5e1" />
        </g>
      </svg>
    </div>
  )
}

export function HomeView({ onNavigate }: HomeViewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pt-6 pb-10 sm:px-6">
      <section className="grid overflow-hidden rounded-[28px] border border-[#dfe7e0] bg-[#0f3d2e] lg:grid-cols-12">
        <div className="flex flex-col justify-between p-6 text-white sm:p-9 lg:col-span-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold tracking-wider text-emerald-100 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f5c84c]" />
              <span>MOBILITAS HIJAU / KOTA MEDAN</span>
            </div>

            <h1 className="mt-5 text-3xl leading-[1.12] font-black tracking-tight text-white sm:text-[42px]">
              Saatnya Bergerak Lebih Cerdas untuk Medan yang Lebih Hijau.
            </h1>

            <p className="mt-4 max-w-md text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
              Kenali transportasi umum, pahami dampak perjalananmu, dan mulai berkontribusi untuk
              mobilitas Kota Medan yang lebih berkelanjutan.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('learning')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#f5c84c] px-5 py-3 text-xs font-extrabold text-[#0f291e] transition hover:bg-[#eab934]"
            >
              <span>Mulai Belajar</span>
              <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-[#0f172a] transition hover:bg-emerald-50"
            >
              <span>Hitung Jejak Karbon</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <MedanHeroIllustration />
        </div>
      </section>

      <section>
        <div className="text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
          01 / KENAPA BERUBAH?
        </div>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0f172a] sm:text-3xl">
          Satu perjalanan, banyak manfaat
        </h2>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-[#e2e8df] bg-white p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef7f2] text-[#176b4d]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="4" y="4" width="16" height="13" rx="2.5" />
                <path d="M4 11h16M8 17v2.5M16 17v2.5" />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-extrabold text-[#0f172a]">Kurangi kemacetan</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
              Lebih banyak orang dalam satu bus berarti lebih sedikit kendaraan di jalan.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e2e8df] bg-white p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef7f2] text-[#176b4d]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-extrabold text-[#0f172a]">Tekan emisi perjalanan</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
              Beralih moda bisa menurunkan emisi CO2 per penumpang, terutama bila bus terisi.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e2e8df] bg-white p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef7f2] text-[#176b4d]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <h3 className="mt-4 text-sm font-extrabold text-[#0f172a]">
              Jelajahi Medan lebih mudah
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
              Kenali halte di sekitar sekolah, kampus, atau kantor sebelum berangkat.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
          02 / JELAJAHI MOVEMEDAN
        </div>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0f172a] sm:text-3xl">
          Mulai dari langkah kecil
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate('learning')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8df] bg-white px-4 py-4 text-left transition hover:border-[#176b4d]"
          >
            <span className="flex items-center gap-3 text-xs font-extrabold text-[#0f172a]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef7f2] text-[#176b4d]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
                  <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
                </svg>
              </span>
              <span>Belajar naik bus</span>
            </span>
            <span className="text-xs font-bold text-[#64748b]">→</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('routes')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8df] bg-white px-4 py-4 text-left transition hover:border-[#176b4d]"
          >
            <span className="flex items-center gap-3 text-xs font-extrabold text-[#0f172a]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef7f2] text-[#176b4d]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <span>Cari rute &amp; halte</span>
            </span>
            <span className="text-xs font-bold text-[#64748b]">→</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8df] bg-white px-4 py-4 text-left transition hover:border-[#176b4d]"
          >
            <span className="flex items-center gap-3 text-xs font-extrabold text-[#0f172a]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef7f2] text-[#176b4d]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3v18h18" />
                  <path d="M7 14l4-4 3 3 5-6" />
                </svg>
              </span>
              <span>Hitung emisi</span>
            </span>
            <span className="text-xs font-bold text-[#64748b]">→</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('challenges')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8df] bg-white px-4 py-4 text-left transition hover:border-[#176b4d]"
          >
            <span className="flex items-center gap-3 text-xs font-extrabold text-[#0f172a]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eef7f2] text-[#176b4d]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="8" r="5" />
                  <path d="M8.5 12.5 7 21l5-3 5 3-1.5-8.5" />
                </svg>
              </span>
              <span>Ikuti tantangan</span>
            </span>
            <span className="text-xs font-bold text-[#64748b]">→</span>
          </button>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d4e5da] bg-[#eef7f1] px-6 py-4">
        <p className="text-sm font-extrabold text-[#0f172a]">
          Coba naik bus untuk satu perjalanan minggu ini.
        </p>

        <button
          type="button"
          onClick={() => onNavigate('routes')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#176b4d] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#12563e]"
        >
          <span>Temukan halte</span>
          <span aria-hidden="true">→</span>
        </button>
      </section>
    </div>
  )
}
