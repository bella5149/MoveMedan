'use client'

import React, { useMemo, useState } from 'react'
import type { TransitRouteItem } from './types'

interface RouteExplorerProps {
  routes: TransitRouteItem[]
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
    durationLabel: '60–90 menit',
    outboundStops: [
      { order: 1, name: 'Terminal Amplas' },
      { order: 2, name: 'Amplas' },
      { order: 3, name: 'SMK Parulian 3' },
      { order: 4, name: 'ALS' },
      { order: 5, name: 'Tritura' },
      { order: 19, name: 'Kesawan' },
      { order: 20, name: 'Lapangan Merdeka' },
      { order: 24, name: 'Plaza Medan Fair 2' },
      { order: 32, name: 'Manhattan Time Square' },
      { order: 37, name: 'Terminal Pinang Baris' },
    ],
    returnStops: [
      { order: 1, name: 'Terminal Pinang Baris' },
      { order: 15, name: 'Cambridge' },
      { order: 18, name: 'Lapangan Merdeka' },
      { order: 19, name: 'Stasiun Medan' },
      { order: 27, name: 'Stadion Teladan 1' },
      { order: 38, name: 'Terminal Amplas' },
    ],
    sourceNote: 'Dishub Kota Medan via Pantau Medan (November 2026)',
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
    durationLabel: '45–75 menit',
    outboundStops: [
      { order: 1, name: 'J City' },
      { order: 12, name: 'Lapangan Merdeka' },
      { order: 25, name: 'Plaza Medan Fair' },
    ],
    returnStops: [
      { order: 1, name: 'Plaza Medan Fair' },
      { order: 9, name: 'Lapangan Merdeka' },
      { order: 18, name: 'J City' },
    ],
    sourceNote: 'Dishub Kota Medan via Pantau Medan (November 2026)',
  },
  {
    id: 'k3',
    code: 'K3',
    group: 'city',
    color: '#2563eb',
    title: 'Pasar Belawan ↔ Lapangan Merdeka',
    origin: 'Pasar Belawan',
    destination: 'Lapangan Merdeka',
    outboundCount: 31,
    returnCount: 30,
    durationLabel: '65–95 menit',
    outboundStops: [
      { order: 1, name: 'Pasar Belawan' },
      { order: 16, name: 'Medan Labuhan' },
      { order: 31, name: 'Lapangan Merdeka' },
    ],
    returnStops: [
      { order: 1, name: 'Lapangan Merdeka' },
      { order: 15, name: 'Medan Labuhan' },
      { order: 30, name: 'Pasar Belawan' },
    ],
    sourceNote: 'Dishub Kota Medan via Pantau Medan (November 2026)',
  },
  {
    id: 'k4',
    code: 'K4',
    group: 'city',
    color: '#7c3aed',
    title: 'Pasar Induk ↔ Lapangan Merdeka',
    origin: 'Pasar Induk',
    destination: 'Lapangan Merdeka',
    outboundCount: 37,
    returnCount: 30,
    durationLabel: '65–95 menit',
    outboundStops: [
      { order: 1, name: 'Pasar Induk' },
      { order: 19, name: 'Medan Tuntungan' },
      { order: 37, name: 'Lapangan Merdeka' },
    ],
    returnStops: [
      { order: 1, name: 'Lapangan Merdeka' },
      { order: 15, name: 'Medan Tuntungan' },
      { order: 30, name: 'Pasar Induk' },
    ],
    sourceNote: 'Dishub Kota Medan via Pantau Medan (November 2026)',
  },
  {
    id: 'k5',
    code: 'K5',
    group: 'city',
    color: '#be185d',
    title: 'Stasiun Bandar Khalipah ↔ Lapangan Merdeka',
    origin: 'Stasiun Bandar Khalipah',
    destination: 'Lapangan Merdeka',
    outboundCount: 18,
    returnCount: 19,
    durationLabel: '40–65 menit',
    outboundStops: [
      { order: 1, name: 'Stasiun Bandar Khalipah' },
      { order: 9, name: 'Percut Sei Tuan' },
      { order: 18, name: 'Lapangan Merdeka' },
    ],
    returnStops: [
      { order: 1, name: 'Lapangan Merdeka' },
      { order: 10, name: 'Percut Sei Tuan' },
      { order: 19, name: 'Stasiun Bandar Khalipah' },
    ],
    sourceNote: 'Dishub Kota Medan via Pantau Medan (November 2026)',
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
      { order: 12, name: 'Tanjung Morawa' },
      { order: 24, name: 'Terminal Lubuk Pakam' },
    ],
    returnStops: [
      { order: 1, name: 'Terminal Lubuk Pakam' },
      { order: 12, name: 'Tanjung Morawa' },
      { order: 24, name: 'Stadion Teladan' },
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
      { order: 13, name: 'Binjai - Medan' },
      { order: 25, name: 'Terminal Ikan Paus' },
    ],
    returnStops: [
      { order: 1, name: 'Terminal Ikan Paus' },
      { order: 13, name: 'Binjai - Medan' },
      { order: 25, name: 'Simpang Barat' },
    ],
  },
]

export function RouteExplorer({ routes }: RouteExplorerProps) {
  const list = routes && routes.length > 0 ? routes : DEFAULT_ROUTES
  const [query, setQuery] = useState('')
  const [selectedCode, setSelectedCode] = useState<string>(list[0]?.code || 'K1')
  const [detailOpen, setDetailOpen] = useState(false)

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return list
    return list.filter((r) => {
      const inTitle = r.title.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)
      const inOut = r.outboundStops.some((s) => s.name.toLowerCase().includes(q))
      const inRet = r.returnStops.some((s) => s.name.toLowerCase().includes(q))
      return inTitle || inOut || inRet
    })
  }, [list, query])

  const activeRoute =
    filteredRoutes.find((r) => r.code === selectedCode) ||
    list.find((r) => r.code === selectedCode) ||
    list[0]

  const cityRoutes = filteredRoutes.filter((r) => r.group === 'city')
  const regionalRoutes = filteredRoutes.filter((r) => r.group === 'regional')

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
            DIREKTORI TRANSPORTASI
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-[#0f172a]">Rute &amp; Halte Medan Raya</h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Jelajahi koridor Bus Listrik Medan dan sambungan BRT Mebidang ke Binjai dan Deli Serdang.
          </p>
        </div>
        <div className="rounded-full border border-[#dce6dd] bg-white px-3.5 py-1.5 text-xs font-bold text-[#176b4d]">
          5 KORIDOR KOTA + 2 KORIDOR REGIONAL
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#e2e8df] bg-white p-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari lokasi atau halte (misal: Kesawan, Amplas)..."
              className="w-full rounded-xl border border-[#e2e8df] bg-[#f8faf8] px-3.5 py-2.5 text-sm text-[#0f172a] focus:border-[#176b4d] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="rounded-2xl border border-[#e2e8df] bg-white p-4">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              BUS LISTRIK MEDAN
            </div>
            <div className="space-y-2">
              {cityRoutes.map((route) => {
                const isSelected = activeRoute?.code === route.code
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => {
                      setSelectedCode(route.code)
                      setDetailOpen(false)
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-[#176b4d] bg-[#eef7f2]'
                        : 'border-[#edf2eb] bg-white hover:bg-[#f8faf8]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white"
                        style={{ backgroundColor: route.color }}
                      >
                        {route.code}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#0f172a]">{route.title}</div>
                        <div className="mt-0.5 text-[11px] text-[#64748b]">
                          {route.outboundCount} / {route.returnCount} halte · {route.durationLabel}
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#94a3b8]">›</span>
                  </button>
                )
              })}
            </div>

            {regionalRoutes.length > 0 && (
              <>
                <div className="mb-3 mt-5 text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  BRT MEBIDANG · LAYANAN TERPISAH
                </div>
                <div className="space-y-2">
                  {regionalRoutes.map((route) => {
                    const isSelected = activeRoute?.code === route.code
                    return (
                      <button
                        key={route.id}
                        type="button"
                        onClick={() => {
                          setSelectedCode(route.code)
                          setDetailOpen(false)
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? 'border-[#176b4d] bg-[#eef7f2]'
                            : 'border-[#edf2eb] bg-white hover:bg-[#f8faf8]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#64748b] text-xs font-extrabold text-white">
                            {route.code}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-[#0f172a]">{route.title}</div>
                            <div className="mt-0.5 text-[11px] text-[#64748b]">
                              {route.durationLabel}
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#94a3b8]">›</span>
                      </button>
                    )
                  })}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setDetailOpen((prev) => !prev)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b4d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#12563e]"
            >
              <span>{detailOpen ? 'Sembunyikan Detail Rute' : 'Lihat Detail Rute'}</span>
              <span aria-hidden="true">→</span>
            </button>
            <p className="mt-2 text-[11px] text-[#64748b]">
              Perkiraan waktu: simulasi, bukan jadwal resmi.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#e2e8df] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-[#f1f5f2] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                PETA SKEMATIS · TIDAK BERSKALA
              </span>
              <span className="text-xs font-bold text-[#475569]">U ↑</span>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e6ede4] bg-[#eef4ed]">
              <svg viewBox="0 0 760 390" className="h-auto w-full" role="img" aria-label="Peta skematis jalur Trans Metro Deli Medan">
                <rect width="760" height="390" fill="#eef4ed" />
                <path d="M0 120 H760 M0 240 H760 M190 0 V390 M450 0 V390" stroke="#dce6da" strokeWidth="1.5" />
                <path d="M415 0 Q395 190 420 390" stroke="#cbd9e6" strokeWidth="12" fill="none" />

                <text x="115" y="135" fill="#7c8f82" fontSize="10" fontWeight="700">MEDAN HELVETIA</text>
                <text x="530" y="35" fill="#7c8f82" fontSize="10" fontWeight="700">BELAWAN</text>
                <text x="545" y="115" fill="#7c8f82" fontSize="10" fontWeight="700">MEDAN LABUHAN</text>
                <text x="595" y="185" fill="#7c8f82" fontSize="10" fontWeight="700">PERCUT SEI TUAN</text>
                <text x="200" y="255" fill="#7c8f82" fontSize="10" fontWeight="700">MEDAN TUNTUNGAN</text>
                <text x="465" y="255" fill="#7c8f82" fontSize="10" fontWeight="700">MEDAN KOTA</text>
                <text x="605" y="345" fill="#7c8f82" fontSize="10" fontWeight="700">DELI SERDANG</text>

                {/* K3 Belawan - Lapangan Merdeka */}
                <polyline
                  points="515,45 492,105 470,155 445,192"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth={selectedCode === 'K3' ? 6 : 4}
                />
                {/* K1 Pinang Baris - Lapangan Merdeka - Amplas */}
                <polyline
                  points="95,145 195,175 310,192 445,192 525,255 615,315"
                  fill="none"
                  stroke="#176b4d"
                  strokeWidth={selectedCode === 'K1' ? 6 : 4}
                />
                {/* K2 Plaza Medan Fair - Lapangan Merdeka - J City */}
                <polyline
                  points="325,155 445,192 385,255 375,320"
                  fill="none"
                  stroke="#b4691e"
                  strokeWidth={selectedCode === 'K2' ? 6 : 4}
                />
                {/* K4 Pasar Induk - Lapangan Merdeka */}
                <polyline
                  points="135,320 235,270 325,215 445,192"
                  fill="none"
                  stroke="#7c3aed"
                  strokeWidth={selectedCode === 'K4' ? 6 : 4}
                />
                {/* K5 Lapangan Merdeka - Bandar Khalipah */}
                <polyline
                  points="445,192 555,205 675,180"
                  fill="none"
                  stroke="#be185d"
                  strokeWidth={selectedCode === 'K5' ? 6 : 4}
                />

                {/* Label simpul */}
                <g>
                  <circle cx="95" cy="145" r="6" fill="#fff" stroke="#176b4d" strokeWidth="3" />
                  <rect x="52" y="108" width="86" height="24" rx="12" fill="#fff" stroke="#d1dbd3" />
                  <text x="95" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">Pinang Baris</text>
                </g>

                <g>
                  <circle cx="515" cy="45" r="6" fill="#fff" stroke="#2563eb" strokeWidth="3" />
                  <rect x="525" y="33" width="96" height="24" rx="12" fill="#fff" stroke="#d1dbd3" />
                  <text x="573" y="49" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">Pasar Belawan</text>
                </g>

                <g>
                  <circle cx="325" cy="155" r="5" fill="#fff" stroke="#b4691e" strokeWidth="2.5" />
                  <rect x="242" y="125" width="112" height="22" rx="11" fill="#fff" stroke="#d1dbd3" />
                  <text x="298" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">Plaza Medan Fair</text>
                </g>

                <g>
                  <circle cx="445" cy="192" r="7" fill="#176b4d" stroke="#fff" strokeWidth="2.5" />
                  <rect x="455" y="142" width="118" height="26" rx="13" fill="#0f3d2e" />
                  <text x="514" y="159" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">Lapangan Merdeka</text>
                </g>

                <g>
                  <circle cx="675" cy="180" r="6" fill="#fff" stroke="#be185d" strokeWidth="3" />
                  <rect x="615" y="192" width="118" height="24" rx="12" fill="#fff" stroke="#d1dbd3" />
                  <text x="674" y="208" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">Bandar Khalipah</text>
                </g>

                <g>
                  <circle cx="135" cy="320" r="6" fill="#fff" stroke="#7c3aed" strokeWidth="3" />
                  <rect x="85" y="332" width="98" height="24" rx="12" fill="#fff" stroke="#d1dbd3" />
                  <text x="134" y="348" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">Pasar Induk</text>
                </g>

                <g>
                  <circle cx="375" cy="320" r="6" fill="#fff" stroke="#b4691e" strokeWidth="3" />
                  <rect x="342" y="332" width="66" height="24" rx="12" fill="#fff" stroke="#d1dbd3" />
                  <text x="375" y="348" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">J City</text>
                </g>

                <g>
                  <circle cx="615" cy="315" r="6" fill="#fff" stroke="#176b4d" strokeWidth="3" />
                  <rect x="572" y="328" width="112" height="24" rx="12" fill="#fff" stroke="#d1dbd3" />
                  <text x="628" y="344" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">Terminal Amplas</text>
                </g>
              </svg>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2eb] pt-3 text-[11px] text-[#475569]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-[#176b4d]">— K1</span>
                <span className="font-bold text-[#b4691e]">— K2</span>
                <span className="font-bold text-[#2563eb]">— K3</span>
                <span className="font-bold text-[#7c3aed]">— K4</span>
                <span className="font-bold text-[#be185d]">— K5</span>
                <span>○ Halte pilihan</span>
              </div>
              <span className="text-[#64748b]">K11/K12 tersedia di direktori regional</span>
            </div>
          </div>
        </div>
      </div>

      {detailOpen && activeRoute && (
        <div className="mt-6 rounded-2xl border border-[#e2e8df] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf2eb] pb-4">
            <div>
              <span
                className="mr-2 inline-block rounded-md px-2.5 py-0.5 text-xs font-extrabold text-white"
                style={{ backgroundColor: activeRoute.color }}
              >
                {activeRoute.code}
              </span>
              <span className="text-lg font-extrabold text-[#0f172a]">{activeRoute.title}</span>
              <p className="mt-1 text-xs text-[#64748b]">
                {activeRoute.outboundCount} halte pergi · {activeRoute.returnCount} halte pulang ·{' '}
                {activeRoute.durationLabel}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#176b4d]">
                ARAH PERGI · MENUJU {activeRoute.destination.toUpperCase()}
              </h3>
              <ol className="mt-3 space-y-2">
                {activeRoute.outboundStops.map((stop) => (
                  <li
                    key={`out-${stop.order}-${stop.name}`}
                    className="flex items-center gap-3 rounded-xl border border-[#edf2eb] bg-[#fafcf9] px-3.5 py-2 text-xs"
                  >
                    <span className="font-mono font-bold text-[#176b4d]">
                      {String(stop.order).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-[#0f172a]">{stop.name}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#176b4d]">
                ARAH PULANG · MENUJU {activeRoute.origin.toUpperCase()}
              </h3>
              <ol className="mt-3 space-y-2">
                {activeRoute.returnStops.map((stop) => (
                  <li
                    key={`ret-${stop.order}-${stop.name}`}
                    className="flex items-center gap-3 rounded-xl border border-[#edf2eb] bg-[#fafcf9] px-3.5 py-2 text-xs"
                  >
                    <span className="font-mono font-bold text-[#176b4d]">
                      {String(stop.order).padStart(2, '0')}
                    </span>
                    <span className="font-medium text-[#0f172a]">{stop.name}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {activeRoute.sourceNote && (
            <p className="mt-4 text-[11px] text-[#64748b]">Sumber: {activeRoute.sourceNote}</p>
          )}
        </div>
      )}
    </div>
  )
}
