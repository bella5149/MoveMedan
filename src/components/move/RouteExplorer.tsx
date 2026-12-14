'use client'

import React, { useMemo, useState } from 'react'
import type { TransitRouteItem } from './types'

interface RouteExplorerProps {
  routes?: TransitRouteItem[]
}

const DEFAULT_ROUTES: TransitRouteItem[] = [
  {
    id: 'k1',
    code: 'K1',
    group: 'city',
    color: '#176b4d',
    title: 'Terminal Amplas ↔ Terminal Pinang Baris',
    origin: 'Terminal Amplas',
    destination: 'Terminal Pinang Baris',
    outboundCount: 37,
    returnCount: 38,
    durationLabel: '60-90 menit',
    sourceNote:
      'Sumber: data Dishub Kota Medan via Pantau Medan (November 2026) pantaumedan.id/bus-listrik. Nama dan urutan mengikuti sumber. Konfirmasi perubahan rute, jadwal, dan tarif kepada operator sebelum berangkat.',
    outboundStops: [
      { order: 1, name: 'Terminal Amplas' },
      { order: 2, name: 'Amplas' },
      { order: 3, name: 'SMK Parulian 3' },
      { order: 4, name: 'ALS' },
      { order: 5, name: 'Tritura' },
      { order: 6, name: 'Simpang Marendal' },
      { order: 7, name: 'Kehutanan' },
      { order: 8, name: 'SD 100 2' },
      { order: 9, name: 'Simpang Limun 2' },
      { order: 10, name: 'Budi Darma 2' },
      { order: 11, name: 'Air Bersih 2' },
      { order: 12, name: 'Pelangi' },
      { order: 13, name: 'Teladan 2' },
      { order: 14, name: 'Simpang HM Joni 2' },
      { order: 15, name: 'Juanda' },
      { order: 16, name: 'Taman Sri Deli' },
      { order: 17, name: 'Kolam Renang Paradiso' },
      { order: 18, name: 'Gedung Juang 45' },
      { order: 19, name: 'Kesawan' },
      { order: 20, name: 'Lapangan Merdeka' },
      { order: 21, name: 'Deli Park' },
      { order: 22, name: 'Sri Deli' },
      { order: 23, name: 'Mayestik' },
      { order: 24, name: 'Plaza Medan Fair 2' },
      { order: 25, name: 'Mardi Lestari' },
      { order: 26, name: 'Berastagi Supermarket' },
      { order: 27, name: 'RS Advent' },
      { order: 28, name: 'Panca Budi' },
      { order: 29, name: 'Tomang Elok' },
      { order: 30, name: 'RRI' },
      { order: 31, name: 'PRSU' },
      { order: 32, name: 'Manhattan Time Square' },
      { order: 33, name: 'Kodam' },
      { order: 34, name: 'Lotte Mart' },
      { order: 35, name: 'Simpang Pinang Baris' },
      { order: 36, name: 'Sundari' },
      { order: 37, name: 'Terminal Pinang Baris' },
    ],
    returnStops: [
      { order: 1, name: 'Terminal Pinang Baris' },
      { order: 2, name: 'Sundari 2' },
      { order: 3, name: 'Simpang Pinang Baris 2' },
      { order: 4, name: 'Dinas Koperasi' },
      { order: 5, name: 'Kodam 2' },
      { order: 6, name: 'Imigrasi' },
      { order: 7, name: 'RRI 2' },
      { order: 8, name: 'Tomang Elok 2' },
      { order: 9, name: 'Panca Budi 2' },
      { order: 10, name: 'RS Advent 2' },
      { order: 11, name: 'Berastagi Supermarket 2' },
      { order: 12, name: 'Mardi Lestari 2' },
      { order: 13, name: 'RS SMEC' },
      { order: 14, name: 'Gajah Mada' },
      { order: 15, name: 'Cambridge' },
      { order: 16, name: 'Santo Thomas' },
      { order: 17, name: 'Kantor Walikota' },
      { order: 18, name: 'Lapangan Merdeka' },
      { order: 19, name: 'Stasiun Medan' },
      { order: 20, name: 'Pajak Ikan' },
      { order: 21, name: 'Cirebon' },
      { order: 22, name: 'PDAM Tirtanadi' },
      { order: 23, name: 'Klinik Spesialis Bunda' },
      { order: 24, name: 'Yuki Simpang Raya' },
      { order: 25, name: 'Simpang Juanda' },
      { order: 26, name: 'Simpang HM Joni 1' },
      { order: 27, name: 'Stadion Teladan 1' },
      { order: 28, name: 'UISU' },
      { order: 29, name: 'Air Bersih 1' },
      { order: 30, name: 'Budi Darma 1' },
      { order: 31, name: 'Simpang Limun 1' },
      { order: 32, name: 'SD 100 1' },
      { order: 33, name: 'Univa Sm Raja' },
      { order: 34, name: 'Harjosari 1' },
      { order: 35, name: 'Indogrosir' },
      { order: 36, name: 'Masjid Ar Rivai' },
      { order: 37, name: 'RS Mitra Medika' },
      { order: 38, name: 'Terminal Amplas' },
    ],
  },
  {
    id: 'k2',
    code: 'K2',
    group: 'city',
    color: '#b4691e',
    title: 'J City ↔ Plaza Medan Fair',
    origin: 'J City',
    destination: 'Plaza Medan Fair',
    outboundCount: 25,
    returnCount: 18,
    durationLabel: '45-75 menit',
    outboundStops: [
      { order: 1, name: 'J City' },
      { order: 2, name: 'Medan Tuntungan' },
      { order: 3, name: 'Lapangan Merdeka' },
      { order: 4, name: 'Plaza Medan Fair' },
    ],
    returnStops: [
      { order: 1, name: 'Plaza Medan Fair' },
      { order: 2, name: 'Lapangan Merdeka' },
      { order: 3, name: 'Medan Tuntungan' },
      { order: 4, name: 'J City' },
    ],
  },
  {
    id: 'k3',
    code: 'K3',
    group: 'city',
    color: '#1d5fa7',
    title: 'Pasar Belawan ↔ Lapangan Merdeka',
    origin: 'Pasar Belawan',
    destination: 'Lapangan Merdeka',
    outboundCount: 31,
    returnCount: 30,
    durationLabel: '65-95 menit',
    outboundStops: [
      { order: 1, name: 'Pasar Belawan' },
      { order: 2, name: 'Medan Labuhan' },
      { order: 3, name: 'Lapangan Merdeka' },
    ],
    returnStops: [
      { order: 1, name: 'Lapangan Merdeka' },
      { order: 2, name: 'Medan Labuhan' },
      { order: 3, name: 'Pasar Belawan' },
    ],
  },
  {
    id: 'k4',
    code: 'K4',
    group: 'city',
    color: '#7c4ab2',
    title: 'Pasar Induk ↔ Lapangan Merdeka',
    origin: 'Pasar Induk',
    destination: 'Lapangan Merdeka',
    outboundCount: 37,
    returnCount: 30,
    durationLabel: '65-95 menit',
    outboundStops: [
      { order: 1, name: 'Pasar Induk' },
      { order: 2, name: 'Medan Tuntungan' },
      { order: 3, name: 'Lapangan Merdeka' },
    ],
    returnStops: [
      { order: 1, name: 'Lapangan Merdeka' },
      { order: 2, name: 'Medan Tuntungan' },
      { order: 3, name: 'Pasar Induk' },
    ],
  },
  {
    id: 'k5',
    code: 'K5',
    group: 'city',
    color: '#a8295b',
    title: 'Stasiun Bandar Khalipah ↔ Lapangan Merdeka',
    origin: 'Stasiun Bandar Khalipah',
    destination: 'Lapangan Merdeka',
    outboundCount: 18,
    returnCount: 19,
    durationLabel: '40-65 menit',
    outboundStops: [
      { order: 1, name: 'Stasiun Bandar Khalipah' },
      { order: 2, name: 'Percut Sei Tuan' },
      { order: 3, name: 'Lapangan Merdeka' },
    ],
    returnStops: [
      { order: 1, name: 'Lapangan Merdeka' },
      { order: 2, name: 'Percut Sei Tuan' },
      { order: 3, name: 'Stasiun Bandar Khalipah' },
    ],
  },
  {
    id: 'k11',
    code: 'K11',
    group: 'regional',
    color: '#475569',
    title: 'Stadion Teladan ↔ Terminal Lubuk Pakam',
    origin: 'Stadion Teladan',
    destination: 'Terminal Lubuk Pakam',
    outboundCount: 24,
    returnCount: 24,
    durationLabel: 'BRT Mebidang · 24 pemberhentian dilaporkan',
    outboundStops: [
      { order: 1, name: 'Stadion Teladan' },
      { order: 2, name: 'Deli Serdang' },
      { order: 3, name: 'Terminal Lubuk Pakam' },
    ],
    returnStops: [
      { order: 1, name: 'Terminal Lubuk Pakam' },
      { order: 2, name: 'Deli Serdang' },
      { order: 3, name: 'Stadion Teladan' },
    ],
  },
  {
    id: 'k12',
    code: 'K12',
    group: 'regional',
    color: '#475569',
    title: 'Simpang Barat ↔ Terminal Ikan Paus',
    origin: 'Simpang Barat',
    destination: 'Terminal Ikan Paus',
    outboundCount: 25,
    returnCount: 25,
    durationLabel: 'BRT Mebidang · 25 pemberhentian dilaporkan',
    outboundStops: [
      { order: 1, name: 'Simpang Barat' },
      { order: 2, name: 'Direktori Regional' },
      { order: 3, name: 'Terminal Ikan Paus' },
    ],
    returnStops: [
      { order: 1, name: 'Terminal Ikan Paus' },
      { order: 2, name: 'Direktori Regional' },
      { order: 3, name: 'Simpang Barat' },
    ],
  },
]

export function RouteExplorer({ routes }: RouteExplorerProps) {
  const routeList = routes && routes.length > 0 ? routes : DEFAULT_ROUTES
  const cityRoutes = routeList.filter((r) => r.group === 'city')
  const regionalRoutes = routeList.filter((r) => r.group === 'regional')

  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string>(routeList[0]?.id ?? 'k1')
  const [detailOpen, setDetailOpen] = useState(false)

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return routeList
    return routeList.filter((r) => {
      const inMeta =
        r.code.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q) ||
        r.destination.toLowerCase().includes(q)
      const inStops =
        r.outboundStops.some((s) => s.name.toLowerCase().includes(q)) ||
        r.returnStops.some((s) => s.name.toLowerCase().includes(q))
      return inMeta || inStops
    })
  }, [routeList, query])

  const activeRoute = useMemo(
    () =>
      routeList.find((r) => r.id === selectedId) ??
      filteredRoutes[0] ??
      routeList[0],
    [routeList, selectedId, filteredRoutes],
  )

  function openDetail(routeId?: string) {
    if (routeId) setSelectedId(routeId)
    setDetailOpen(true)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (detailOpen && activeRoute) {
    const isRegional = activeRoute.group === 'regional'
    const outMid = Math.ceil(activeRoute.outboundStops.length / 2)
    const outLeft = activeRoute.outboundStops.slice(0, outMid)
    const outRight = activeRoute.outboundStops.slice(outMid)

    const retMid = Math.ceil(activeRoute.returnStops.length / 2)
    const retLeft = activeRoute.returnStops.slice(0, retMid)
    const retRight = activeRoute.returnStops.slice(retMid)

    return (
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <button
          type="button"
          onClick={() => setDetailOpen(false)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#176b4d] hover:underline"
        >
          <span>←</span>
          <span>Kembali ke Rute &amp; Halte</span>
        </button>

        <div className="mt-4 rounded-[28px] border border-[#e2e8df] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {cityRoutes.map((r) => {
                const active = !isRegional && r.id === activeRoute.id
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                      active
                        ? 'bg-[#176b4d] text-white'
                        : 'border border-[#e2e8df] bg-[#fafcf9] text-[#334155] hover:border-[#176b4d]'
                    }`}
                  >
                    {r.code}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() =>
                  setSelectedId(
                    isRegional ? activeRoute.id : regionalRoutes[0]?.id ?? 'k11',
                  )
                }
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  isRegional
                    ? 'bg-[#176b4d] text-white'
                    : 'border border-[#e2e8df] bg-[#fafcf9] text-[#334155] hover:border-[#176b4d]'
                }`}
              >
                Mebidang
              </button>
            </div>

            <div className="text-right">
              <div className="text-xs font-extrabold text-[#0f172a]">
                {activeRoute.origin}
              </div>
              <div className="text-xs font-semibold text-[#64748b]">
                {activeRoute.destination}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2ec] pt-4 text-xs text-[#475569]">
            <span>
              <strong className="font-extrabold text-[#0f172a]">{activeRoute.code}.</strong>{' '}
              {activeRoute.group === 'city' ? 'Bus Listrik Medan' : 'BRT Mebidang'}
            </span>
            <span>
              {activeRoute.outboundCount} halte pergi · {activeRoute.returnCount} halte pulang ·{' '}
              {activeRoute.durationLabel} (estimasi simulasi)
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6">
            <div className="text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
              ARAH PERGI
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#0f172a]">
              Menuju {activeRoute.destination}
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#fafcf9] p-3.5">
                <div className="mb-2 text-[10px] font-extrabold tracking-wider text-[#64748b] uppercase">
                  HALTE 01-{String(outLeft.length).padStart(2, '0')}
                </div>
                <ol className="space-y-1.5 text-xs">
                  {outLeft.map((stop) => (
                    <li key={`out-l-${stop.order}`} className="flex items-start gap-2">
                      <span className="font-extrabold text-[#176b4d]">
                        {String(stop.order).padStart(2, '0')}
                      </span>
                      <span className="text-[#c6d1c6]">|</span>
                      <span className="font-medium text-[#1e293b]">{stop.name}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl bg-[#fafcf9] p-3.5">
                <div className="mb-2 text-[10px] font-extrabold tracking-wider text-[#64748b] uppercase">
                  HALTE {String((outLeft[outLeft.length]?.order ?? 0) + 1).padStart(2, '0')}-
                  {String(activeRoute.outboundStops.length).padStart(2, '0')}
                </div>
                <ol className="space-y-1.5 text-xs">
                  {outRight.map((stop) => (
                    <li key={`out-r-${stop.order}`} className="flex items-start gap-2">
                      <span className="font-extrabold text-[#176b4d]">
                        {String(stop.order).padStart(2, '0')}
                      </span>
                      <span className="text-[#c6d1c6]">|</span>
                      <span className="font-medium text-[#1e293b]">{stop.name}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#e2e8df] bg-white p-6">
            <div className="text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
              ARAH PULANG
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#0f172a]">
              Menuju {activeRoute.origin}
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#fafcf9] p-3.5">
                <div className="mb-2 text-[10px] font-extrabold tracking-wider text-[#64748b] uppercase">
                  HALTE 01-{String(retLeft.length).padStart(2, '0')}
                </div>
                <ol className="space-y-1.5 text-xs">
                  {retLeft.map((stop) => (
                    <li key={`ret-l-${stop.order}`} className="flex items-start gap-2">
                      <span className="font-extrabold text-[#176b4d]">
                        {String(stop.order).padStart(2, '0')}
                      </span>
                      <span className="text-[#c6d1c6]">|</span>
                      <span className="font-medium text-[#1e293b]">{stop.name}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl bg-[#fafcf9] p-3.5">
                <div className="mb-2 text-[10px] font-extrabold tracking-wider text-[#64748b] uppercase">
                  HALTE {String((retLeft[retLeft.length]?.order ?? 0) + 1).padStart(2, '0')}-
                  {String(activeRoute.returnStops.length).padStart(2, '0')}
                </div>
                <ol className="space-y-1.5 text-xs">
                  {retRight.map((stop) => (
                    <li key={`ret-r-${stop.order}`} className="flex items-start gap-2">
                      <span className="font-extrabold text-[#176b4d]">
                        {String(stop.order).padStart(2, '0')}
                      </span>
                      <span className="text-[#c6d1c6]">|</span>
                      <span className="font-medium text-[#1e293b]">{stop.name}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-[#e2e8df] bg-white px-5 py-4 text-[11px] leading-relaxed text-[#64748b]">
          {activeRoute.sourceNote ??
            'Sumber: data Dishub Kota Medan via Pantau Medan (November 2026) pantaumedan.id/bus-listrik. Nama dan urutan mengikuti sumber. Konfirmasi perubahan rute, jadwal, dan tarif kepada operator sebelum berangkat.'}
        </div>
      </div>
    )
  }

  const filteredCity = filteredRoutes.filter((r) => r.group === 'city')
  const filteredRegional = filteredRoutes.filter((r) => r.group === 'regional')

  return (
    <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
            DIREKTORI TRANSPORTASI
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
            Rute &amp; Halte Medan Raya
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Jelajahi koridor Bus Listrik Medan dan sambungan BRT Mebidang ke Binjai dan Deli
            Serdang.
          </p>
        </div>

        <span className="rounded-full border border-[#d7e3dc] bg-white px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-[#176b4d] uppercase">
          5 KORIDOR KOTA + 2 KORIDOR REGIONAL
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-[28px] border border-[#e2e8df] bg-white p-5 lg:col-span-5">
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#64748b]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari lokasi atau halte"
              className="w-full rounded-xl border border-[#dce4dc] bg-[#fafcf9] py-2.5 pr-3.5 pl-10 text-xs font-medium text-[#0f172a] outline-none transition focus:border-[#176b4d] focus:bg-white"
            />
          </div>

          <div className="text-[10px] font-extrabold tracking-wider text-[#64748b] uppercase">
            BUS LISTRIK MEDAN
          </div>

          <div className="space-y-2">
            {filteredCity.map((route) => {
              const selected = activeRoute?.id === route.id
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => setSelectedId(route.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                    selected
                      ? 'border-[#b9d9c8] bg-[#eef7f2]'
                      : 'border-[#eef2ec] bg-white hover:bg-[#fafcf9]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white"
                      style={{ backgroundColor: route.color }}
                    >
                      {route.code}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-[#0f172a]">
                        {route.title}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#64748b]">
                        {route.outboundCount} / {route.returnCount} halte · {route.durationLabel}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#64748b]">›</span>
                </button>
              )
            })}
          </div>

          <div className="pt-1 text-[10px] font-extrabold tracking-wider text-[#64748b] uppercase">
            BRT MEBIDANG · LAYANAN TERPISAH
          </div>

          <div className="space-y-2">
            {filteredRegional.map((route) => {
              const selected = activeRoute?.id === route.id
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => setSelectedId(route.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                    selected
                      ? 'border-[#b9d9c8] bg-[#eef7f2]'
                      : 'border-[#eef2ec] bg-white hover:bg-[#fafcf9]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e2e8f0] text-xs font-black text-[#334155]">
                      {route.code}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-[#0f172a]">
                        {route.title}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#64748b]">
                        {route.durationLabel}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#64748b]">›</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => openDetail(activeRoute?.id)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b4d] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[#12563e]"
          >
            <span>Lihat Detail Rute</span>
            <span aria-hidden="true">→</span>
          </button>

          <p className="text-[11px] text-[#64748b]">
            Perkiraan waktu: simulasi, bukan jadwal resmi.
          </p>
        </div>

        <div className="rounded-[28px] border border-[#e2e8df] bg-white p-4 lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-[#dce6dc] bg-[#f4f7f2]">
            <div className="flex items-center justify-between px-4 pt-3.5">
              <span className="rounded-lg border border-[#d7e2d7] bg-white/90 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#475569] uppercase">
                PETA SKEMATIS · TIDAK BERSKALA
              </span>
              <span className="text-xs font-extrabold text-[#334155]">U ↑</span>
            </div>

            <svg
              viewBox="0 0 700 430"
              className="h-[340px] w-full sm:h-[400px]"
              role="img"
              aria-label="Peta skematis koridor Trans Metro Deli di Kota Medan"
            >
              <rect width="700" height="430" fill="#f3f7f1" />
              <g stroke="#e3ebe0" strokeWidth="1">
                <line x1="0" y1="70" x2="700" y2="70" />
                <line x1="0" y1="145" x2="700" y2="145" />
                <line x1="0" y1="220" x2="700" y2="220" />
                <line x1="0" y1="295" x2="700" y2="295" />
                <line x1="0" y1="365" x2="700" y2="365" />
                <line x1="115" y1="0" x2="115" y2="430" />
                <line x1="230" y1="0" x2="230" y2="430" />
                <line x1="345" y1="0" x2="345" y2="430" />
                <line x1="460" y1="0" x2="460" y2="430" />
                <line x1="575" y1="0" x2="575" y2="430" />
              </g>

              <path
                d="M365 0 C355 110, 385 210, 395 310 C402 360, 412 400, 425 430"
                fill="none"
                stroke="#cfe0ea"
                strokeWidth="12"
              />

              <path
                d="M0 150 Q210 155 415 215 T700 245"
                fill="none"
                stroke="#ffffff"
                strokeWidth="7"
              />
              <path
                d="M415 35 L415 430"
                fill="none"
                stroke="#ffffff"
                strokeWidth="6"
              />
              <path
                d="M70 375 Q245 290 415 215"
                fill="none"
                stroke="#ffffff"
                strokeWidth="5"
              />

              <g fill="#7c8f82" fontSize="9.5" fontWeight="700" letterSpacing="1.2">
                <text x="535" y="25">BELAWAN</text>
                <text x="488" y="88">MEDAN LABUHAN</text>
                <text x="128" y="132">MEDAN HELVETIA</text>
                <text x="528" y="172">PERCUT SEI TUAN</text>
                <text x="135" y="285">MEDAN TUNTUNGAN</text>
                <text x="455" y="295">MEDAN KOTA</text>
                <text x="535" y="365">DELI SERDANG</text>
              </g>

              <polyline
                points="90,152 175,172 260,185 355,198 415,212 485,288 555,342"
                fill="none"
                stroke="#176b4d"
                strokeWidth={activeRoute?.code === 'K1' ? 6 : 4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={activeRoute?.code && activeRoute.code !== 'K1' ? 0.55 : 1}
              />

              <polyline
                points="280,155 362,185 415,212 372,265 342,320"
                fill="none"
                stroke="#b4691e"
                strokeWidth={activeRoute?.code === 'K2' ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={activeRoute?.code && activeRoute.code !== 'K2' ? 0.55 : 1}
              />

              <polyline
                points="458,42 442,102 428,158 415,212"
                fill="none"
                stroke="#1d5fa7"
                strokeWidth={activeRoute?.code === 'K3' ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={activeRoute?.code && activeRoute.code !== 'K3' ? 0.55 : 1}
              />

              <polyline
                points="115,342 205,292 295,248 415,212"
                fill="none"
                stroke="#7c4ab2"
                strokeWidth={activeRoute?.code === 'K4' ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={activeRoute?.code && activeRoute.code !== 'K4' ? 0.55 : 1}
              />

              <polyline
                points="415,212 495,218 575,192 638,202"
                fill="none"
                stroke="#a8295b"
                strokeWidth={activeRoute?.code === 'K5' ? 6 : 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={activeRoute?.code && activeRoute.code !== 'K5' ? 0.55 : 1}
              />

              <g>
                <circle cx="90" cy="152" r="5" fill="#fff" stroke="#176b4d" strokeWidth="2.5" />
                <rect x="48" y="122" width="84" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="90" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  Pinang Baris
                </text>
              </g>

              <g>
                <circle cx="280" cy="155" r="4.5" fill="#fff" stroke="#b4691e" strokeWidth="2.5" />
                <rect x="228" y="125" width="104" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="280" y="139" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  Plaza Medan Fair
                </text>
              </g>

              <g>
                <circle cx="458" cy="42" r="5" fill="#fff" stroke="#1d5fa7" strokeWidth="2.5" />
                <rect x="468" y="30" width="94" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="515" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  Pasar Belawan
                </text>
              </g>

              <g>
                <rect x="424" y="172" width="112" height="25" rx="12" fill="#0f3d2e" />
                <text x="480" y="188" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">
                  Lapangan Merdeka
                </text>
                <circle cx="415" cy="212" r="6" fill="#0f3d2e" stroke="#fff" strokeWidth="2.5" />
              </g>

              <g>
                <circle cx="638" cy="202" r="5" fill="#fff" stroke="#a8295b" strokeWidth="2.5" />
                <rect x="572" y="212" width="108" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="626" y="226" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  Bandar Khalipah
                </text>
              </g>

              <g>
                <circle cx="115" cy="342" r="5" fill="#fff" stroke="#7c4ab2" strokeWidth="2.5" />
                <rect x="70" y="352" width="90" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="115" y="366" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  Pasar Induk
                </text>
              </g>

              <g>
                <circle cx="342" cy="320" r="4.5" fill="#fff" stroke="#b4691e" strokeWidth="2.5" />
                <rect x="316" y="330" width="52" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="342" y="344" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  J City
                </text>
              </g>

              <g>
                <circle cx="555" cy="342" r="5" fill="#fff" stroke="#176b4d" strokeWidth="2.5" />
                <rect x="515" y="354" width="104" height="22" rx="11" fill="#fff" stroke="#dce6dc" />
                <text x="567" y="368" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  Terminal Amplas
                </text>
              </g>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2ebe0] bg-white/95 px-4 py-2.5 text-[11px] font-semibold text-[#334155]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-3.5 rounded bg-[#176b4d]" /> K1
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-3.5 rounded bg-[#b4691e]" /> K2
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-3.5 rounded bg-[#1d5fa7]" /> K3
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-3.5 rounded bg-[#7c4ab2]" /> K4
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-3.5 rounded bg-[#a8295b]" /> K5
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border-2 border-[#176b4d] bg-white" />{' '}
                  Halte pilihan
                </span>
              </div>
              <span className="text-[#64748b]">K11/K12 tersedia di direktori regional</span>
            </div>
          </div>

          <p className="mt-2.5 px-1 text-[11px] text-[#64748b]">
            Sumber halte K1-K5: Dishub Kota Medan melalui Pantau Medan (November 2026). Peta
            skematis hanya menampilkan halte pilihan.
          </p>
        </div>
      </div>
    </div>
  )
}
