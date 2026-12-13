'use client'

import React from 'react'
import type { MoveView } from './types'

interface HomeViewProps {
  onNavigate: (view: MoveView) => void
}

const BENEFITS = [
  {
    title: 'Kurangi kemacetan',
    desc: 'Lebih banyak orang dalam satu bus berarti lebih sedikit kendaraan di jalan.',
  },
  {
    title: 'Tekan emisi perjalanan',
    desc: 'Beralih moda bisa menurunkan emisi CO2 per penumpang, terutama bila bus terisi.',
  },
  {
    title: 'Jelajahi Medan lebih mudah',
    desc: 'Kenali halte di sekitar sekolah, kampus, atau kantor sebelum berangkat.',
  },
]

const QUICK_LINKS: {
  title: string
  subtitle: string
  view: MoveView
  cta: string
  direction: 'left' | 'right'
}[] = [
  {
    title: 'Belajar naik bus',
    subtitle: 'Kenali rute, pembayaran, dan aturan dasar.',
    view: 'learning',
    cta: 'Mulai belajar',
    direction: 'left',
  },
  {
    title: 'Cari rute & halte',
    subtitle: 'Cek koridor aktif, arah tujuan, dan titik halte.',
    view: 'routes',
    cta: 'Temukan halte',
    direction: 'right',
  },
  {
    title: 'Hitung emisi',
    subtitle: 'Bandingkan estimasi jejak karbon harian.',
    view: 'calculator',
    cta: 'Buka kalkulator',
    direction: 'left',
  },
  {
    title: 'Ikuti tantangan',
    subtitle: 'Coba naik bus untuk satu perjalanan minggu ini.',
    view: 'challenges',
    cta: 'Lihat tantangan',
    direction: 'right',
  },
]

export function HomeView({ onNavigate }: HomeViewProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <section className="grid items-center gap-8 rounded-3xl border border-[#e2e8df] bg-white p-6 sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eef7f2] px-3 py-1 text-xs font-bold tracking-wide text-[#176b4d]">
            <span>•</span>
            <span>MOBILITAS HIJAU / KOTA MEDAN</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0f172a] sm:text-5xl">
            Saatnya Bergerak Lebih Cerdas untuk Medan yang Lebih Hijau.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
            Kenali transportasi umum, pahami dampak perjalananmu, dan mulai berkontribusi untuk
            mobilitas Kota Medan yang lebih berkelanjutan.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('learning')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#12563e]"
            >
              <span>Mulai Belajar</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#d6dfd8] bg-white px-5 py-3 text-sm font-semibold text-[#1e293b] hover:bg-[#f6f8f5]"
            >
              <span>Hitung Jejak Karbon</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex min-h-[260px] flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0f3d2e] via-[#176b4d] to-[#238863] p-6 text-white">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-100">
              <span>TRANS METRO DELI</span>
              <span>MEDAN</span>
            </div>
            <div className="my-6 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <div className="text-xs font-medium text-emerald-100">Koridor Bus Perkotaan</div>
              <div className="mt-1 text-lg font-bold">K1 – K5 &amp; Sambungan Regional</div>
              <p className="mt-1 text-xs text-emerald-50/90">
                Rencanakan titik naik, arah tujuan, dan kurangi emisi perjalanan harianmu.
              </p>
            </div>
            <div className="text-xs text-emerald-100/90">
              Edukasi mobilitas berkelanjutan untuk pelajar, mahasiswa, dan warga Medan.
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
          01 / KENAPA BERUBAH?
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-[#0f172a]">Satu perjalanan, banyak manfaat</h2>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {BENEFITS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#e2e8df] bg-white p-6 shadow-2xs"
            >
              <div className="mb-3 h-2.5 w-10 rounded-full bg-[#dcebe3]" />
              <h3 className="text-base font-bold text-[#0f172a]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
          02 / JELAJAHI MOVEMEDAN
        </div>
        <h2 className="mt-1 text-2xl font-extrabold text-[#0f172a]">Mulai dari langkah kecil</h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {QUICK_LINKS.map((card) => (
            <div
              key={card.title}
              className="flex flex-col justify-between rounded-2xl border border-[#e2e8df] bg-white p-6"
            >
              <div>
                <h3 className="text-lg font-bold text-[#0f172a]">{card.title}</h3>
                <p className="mt-1.5 text-sm text-[#475569]">{card.subtitle}</p>
              </div>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => onNavigate(card.view)}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#176b4d] hover:underline"
                >
                  {card.direction === 'left' && <span aria-hidden="true">←</span>}
                  <span>{card.cta}</span>
                  {card.direction === 'right' && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
