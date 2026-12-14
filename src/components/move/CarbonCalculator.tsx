'use client'

import React, { useMemo, useState } from 'react'
import type { MoveUser, MoveView } from './types'

interface CarbonCalculatorProps {
  user?: MoveUser | null
  onNavigate?: (view: MoveView) => void
  onRefreshActivity?: () => Promise<void> | void
  onCalculate?: (payload: {
    distanceKm: number
    mode: 'motorcycle' | 'car' | 'bus'
    frequencyPerWeek: number
    weeklyCo2Kg: number
    savedVsCarKg: number
  }) => void
}

type TransportMode = 'motorcycle' | 'car' | 'bus'

const EMISSION_FACTORS: Record<TransportMode, { label: string; factorKgPerKm: number; barColor: string }> = {
  motorcycle: {
    label: 'Sepeda motor',
    factorKgPerKm: 0.09,
    barColor: '#7b9384',
  },
  car: {
    label: 'Mobil pribadi',
    factorKgPerKm: 0.18,
    barColor: '#c9a227',
  },
  bus: {
    label: 'Trans Metro Deli',
    factorKgPerKm: 0.04,
    barColor: '#177c57',
  },
}

function formatIdDecimal(value: number): string {
  return value.toFixed(2).replace('.', ',')
}

export function CarbonCalculator({
  user: _user,
  onNavigate,
  onRefreshActivity,
  onCalculate,
}: CarbonCalculatorProps) {
  const [distanceKm, setDistanceKm] = useState<number>(8)
  const [mode, setMode] = useState<TransportMode>('car')
  const [frequencyPerWeek, setFrequencyPerWeek] = useState<number>(5)
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false)

  const weeklyDistanceKm = useMemo(() => {
    const safeDist = Number.isFinite(distanceKm) && distanceKm > 0 ? distanceKm : 0
    const safeFreq = Number.isFinite(frequencyPerWeek) && frequencyPerWeek > 0 ? frequencyPerWeek : 0
    return safeDist * safeFreq
  }, [distanceKm, frequencyPerWeek])

  const totals = useMemo(() => {
    const motorcycle = weeklyDistanceKm * EMISSION_FACTORS.motorcycle.factorKgPerKm
    const car = weeklyDistanceKm * EMISSION_FACTORS.car.factorKgPerKm
    const bus = weeklyDistanceKm * EMISSION_FACTORS.bus.factorKgPerKm

    const selected =
      mode === 'motorcycle' ? motorcycle : mode === 'car' ? car : bus

    const savedVsCar = Math.max(0, car - bus)
    const savedPercent = car > 0 ? Math.round((savedVsCar / car) * 100) : 0
    const maxVal = Math.max(motorcycle, car, bus, 0.01)

    return {
      motorcycle,
      car,
      bus,
      selected,
      savedVsCar,
      savedPercent,
      maxVal,
    }
  }, [weeklyDistanceKm, mode])

  async function handleCalculateSubmit(e: React.FormEvent) {
    e.preventDefault()
    setHasSubmitted(true)
    onCalculate?.({
      distanceKm,
      mode,
      frequencyPerWeek,
      weeklyCo2Kg: totals.selected,
      savedVsCarKg: totals.savedVsCar,
    })
    await onRefreshActivity?.()
  }

  const modeSubtitleLabel =
    mode === 'motorcycle'
      ? 'Sepeda motor'
      : mode === 'car'
        ? 'Mobil pribadi'
        : 'Trans Metro Deli'

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-6 pb-10 sm:px-6">
      <header>
        <div className="inline-flex items-center rounded-md bg-[#e8f3ec] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
          KALKULATOR KARBON
        </div>
        <h1 className="mt-2.5 text-3xl font-black tracking-tight text-[#0f172a] sm:text-[38px]">
          Seberapa Besar Jejak Karbon Perjalananmu?
        </h1>
        <p className="mt-1.5 text-xs text-[#64748b] sm:text-sm">
          Bandingkan estimasi CO2 per penumpang berdasarkan jarak, moda, dan frekuensi perjalanan.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCalculateSubmit}
          className="rounded-2xl border border-[#e2e8df] bg-white p-6 lg:col-span-5"
        >
          <h2 className="text-base font-extrabold text-[#0f172a]">Atur perjalananmu</h2>

          <div className="mt-4">
            <label
              htmlFor="jarak-sekali-jalan"
              className="block text-xs font-bold text-[#1e293b]"
            >
              Jarak sekali jalan
            </label>
            <div className="mt-1.5 flex items-center justify-between rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2.5 focus-within:border-[#176b4d]">
              <input
                id="jarak-sekali-jalan"
                type="number"
                min={0}
                step="0.5"
                value={Number.isNaN(distanceKm) ? '' : distanceKm}
                onChange={(e) => setDistanceKm(parseFloat(e.target.value))}
                className="w-full bg-transparent text-xs font-semibold text-[#0f172a] outline-none"
              />
              <span className="ml-2 text-xs text-[#64748b]">km</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="text-xs font-bold text-[#1e293b]">Moda transportasi</div>
            <div className="mt-1.5 space-y-2">
              {(
                [
                  { id: 'motorcycle', label: 'Sepeda Motor' },
                  { id: 'car', label: 'Mobil Pribadi' },
                  { id: 'bus', label: 'Trans Metro Deli' },
                ] as const
              ).map((item) => {
                const active = mode === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'border-[#9ec4ad] bg-[#eef7f1] text-[#0f172a]'
                        : 'border-[#e2e8df] bg-white text-[#334155] hover:border-[#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                        active ? 'border-[#176b4d]' : 'border-[#94a3b8]'
                      }`}
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-[#176b4d]" />}
                    </span>
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="frekuensi-perjalanan"
              className="block text-xs font-bold text-[#1e293b]"
            >
              Frekuensi perjalanan
            </label>
            <select
              id="frekuensi-perjalanan"
              value={frequencyPerWeek}
              onChange={(e) => setFrequencyPerWeek(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0f172a] outline-none focus:border-[#176b4d]"
            >
              <option value={2}>2 kali perjalanan per minggu</option>
              <option value={3}>3 kali perjalanan per minggu</option>
              <option value={5}>5 kali perjalanan per minggu</option>
              <option value={6}>6 kali perjalanan per minggu</option>
              <option value={10}>10 kali perjalanan per minggu</option>
            </select>
          </div>

          <button
            type="submit"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#176b4d] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#12563e]"
          >
            <span>Hitung Emisi</span>
            <span aria-hidden="true">→</span>
          </button>

          <p className="mt-3 text-[11px] text-[#64748b]">
            Contoh: {Number.isFinite(distanceKm) ? distanceKm : 0} km ×{' '}
            {Number.isFinite(frequencyPerWeek) ? frequencyPerWeek : 0} perjalanan ={' '}
            {weeklyDistanceKm} km per minggu.
          </p>
        </form>

        <div className="rounded-2xl border border-[#e2e8df] bg-white p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center rounded-md bg-[#eef7f1] px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-[#176b4d] uppercase">
                {hasSubmitted ? 'HASIL ESTIMASI · TERHITUNG' : 'HASIL ESTIMASI · SIMULASI'}
              </div>

              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-4xl font-black tracking-tight text-[#0f172a] sm:text-[42px]">
                  {formatIdDecimal(totals.selected)}
                </span>
                <span className="text-xs font-semibold text-[#475569]">kg CO2 / minggu</span>
              </div>

              <p className="mt-1 text-xs text-[#64748b]">
                {modeSubtitleLabel} · {weeklyDistanceKm} km per minggu
              </p>
            </div>

            <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-[#eef7f1] text-[#176b4d]">
              <svg className="h-12 w-12" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="22" fill="#cde6d6" />
                <path
                  d="M20 26c4-3 9-2 12 2 2 3 6 4 10 2 1 6-2 13-8 16-7 3-15 0-18-7-2-5-1-10 4-13Z"
                  fill="#177c57"
                />
                <path
                  d="M42 16c6 0 10 4 10 10-5 1-9-1-11-5-1-2 0-4 1-5Z"
                  fill="#2a9d6e"
                />
              </svg>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-xs font-extrabold text-[#0f172a]">
              Bandingkan moda untuk jarak yang sama
            </h3>

            <div className="mt-3.5 space-y-3">
              {(
                [
                  {
                    key: 'motorcycle',
                    label: EMISSION_FACTORS.motorcycle.label,
                    value: totals.motorcycle,
                    color: EMISSION_FACTORS.motorcycle.barColor,
                  },
                  {
                    key: 'car',
                    label: EMISSION_FACTORS.car.label,
                    value: totals.car,
                    color: EMISSION_FACTORS.car.barColor,
                  },
                  {
                    key: 'bus',
                    label: EMISSION_FACTORS.bus.label,
                    value: totals.bus,
                    color: EMISSION_FACTORS.bus.barColor,
                  },
                ] as const
              ).map((row) => {
                const widthPct = Math.min(100, Math.max(4, (row.value / totals.maxVal) * 100))
                return (
                  <div key={row.key} className="grid grid-cols-12 items-center gap-3">
                    <span className="col-span-4 text-xs font-semibold text-[#1e293b] sm:col-span-3">
                      {row.label}
                    </span>
                    <div className="col-span-6 h-2.5 overflow-hidden rounded-full bg-[#eef2ef] sm:col-span-7">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%`, backgroundColor: row.color }}
                      />
                    </div>
                    <span className="col-span-2 text-right text-xs font-extrabold text-[#0f172a]">
                      {formatIdDecimal(row.value)} kg
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#d6eadc] bg-[#f3faf5] p-3.5">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#176b4d]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </span>
            <div>
              <div className="text-xs font-extrabold text-[#0f172a]">
                Potensi hemat {formatIdDecimal(totals.savedVsCar)} kg CO2 per minggu (
                {totals.savedPercent}%)
              </div>
              <p className="mt-0.5 text-[11px] text-[#475569]">
                Jika mengganti mobil pribadi dengan bus pada perjalanan yang sama.
              </p>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-[#64748b]">
            Contoh faktor: motor 0,09 · mobil 0,18 · bus 0,04 kg CO2 per penumpang-km.
          </p>
        </div>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0f3d2e] px-6 py-5 text-white">
        <div>
          <h2 className="text-base font-extrabold text-white">Ubah estimasi jadi aksi nyata.</h2>
          <p className="mt-0.5 text-xs text-emerald-100/80">
            Faktor bersifat ilustratif; emisi aktual dipengaruhi kendaraan, energi, dan tingkat
            keterisian.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('challenges')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#f5c84c] px-4 py-2.5 text-xs font-extrabold text-[#0f291e] transition hover:bg-[#eab934]"
        >
          <span>Coba Tantangan Mobilitas</span>
          <span aria-hidden="true">→</span>
        </button>
      </section>
    </div>
  )
}
