'use client'

import React, { useMemo, useState } from 'react'
import { postActivity } from './api'
import type { MoveUser, MoveView } from './types'

interface CarbonCalculatorProps {
  user: MoveUser | null
  onNavigate: (view: MoveView) => void
  onRefreshActivity: () => Promise<void> | void
}

type ModeKey = 'motor' | 'mobil' | 'bus'

const EMISSION_FACTORS: Record<ModeKey, { label: string; factor: number; color: string }> = {
  motor: { label: 'Sepeda Motor', factor: 0.09, color: '#64748b' },
  mobil: { label: 'Mobil Pribadi', factor: 0.18, color: '#d97706' },
  bus: { label: 'Trans Metro Deli', factor: 0.04, color: '#176b4d' },
}

export function CarbonCalculator({ user, onNavigate, onRefreshActivity }: CarbonCalculatorProps) {
  const [distanceKm, setDistanceKm] = useState<number>(8)
  const [mode, setMode] = useState<ModeKey>('mobil')
  const [frequencyPerWeek, setFrequencyPerWeek] = useState<number>(5)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const calc = useMemo(() => {
    const safeDist = Math.max(0.1, Number(distanceKm) || 0)
    const safeFreq = Math.max(1, Number(frequencyPerWeek) || 1)
    const weeklyKm = safeDist * safeFreq

    const motorKg = weeklyKm * EMISSION_FACTORS.motor.factor
    const mobilKg = weeklyKm * EMISSION_FACTORS.mobil.factor
    const busKg = weeklyKm * EMISSION_FACTORS.bus.factor

    const selectedKg =
      mode === 'motor' ? motorKg : mode === 'mobil' ? mobilKg : busKg

    const savedFromCarKg = Math.max(0, mobilKg - busKg)
    const savedPercent = mobilKg > 0 ? Math.round((savedFromCarKg / mobilKg) * 100) : 0
    const maxKg = Math.max(motorKg, mobilKg, busKg, 0.1)

    return {
      weeklyKm,
      motorKg,
      mobilKg,
      busKg,
      selectedKg,
      savedFromCarKg,
      savedPercent,
      maxKg,
    }
  }, [distanceKm, mode, frequencyPerWeek])

  async function handleRecordJourney() {
    setNotice(null)
    if (!user) {
      onNavigate('login')
      return
    }
    setSaving(true)
    try {
      const res = await postActivity({
        action: 'journey',
        mode,
        distanceKm: Number(distanceKm) || 1,
        frequencyPerWeek: Number(frequencyPerWeek) || 1,
        emissionKg: Number(calc.selectedKg.toFixed(2)),
      })
      if (!res.ok) {
        setNotice(res.data?.error || 'Gagal mencatat estimasi perjalanan.')
        return
      }
      setNotice('Estimasi perjalanan berhasil dicatat ke aktivitas akunmu.')
      await onRefreshActivity()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <div className="text-xs font-bold uppercase tracking-wider text-[#176b4d]">
        KALKULATOR KARBON
      </div>
      <h1 className="mt-1 text-3xl font-extrabold text-[#0f172a]">
        Seberapa Besar Jejak Karbon Perjalananmu?
      </h1>
      <p className="mt-1.5 text-sm text-[#475569]">
        Bandingkan estimasi CO2 per penumpang berdasarkan jarak, moda, dan frekuensi perjalanan.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#e2e8df] bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-extrabold text-[#0f172a]">Atur perjalananmu</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#334155]">
                Jarak sekali jalan (km)
              </label>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] focus:border-[#176b4d] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-bold text-[#334155]">Moda transportasi</span>
              <div className="mt-2 space-y-2">
                {(['motor', 'mobil', 'bus'] as ModeKey[]).map((key) => (
                  <label
                    key={key}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      mode === key
                        ? 'border-[#176b4d] bg-[#eef7f2] text-[#0f172a]'
                        : 'border-[#e2e8df] bg-white text-[#475569]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="transport-mode"
                        checked={mode === key}
                        onChange={() => setMode(key)}
                      />
                      <span>{EMISSION_FACTORS[key].label}</span>
                    </span>
                    <span className="text-[11px] text-[#64748b]">
                      {EMISSION_FACTORS[key].factor.toFixed(2).replace('.', ',')} kg/km
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#334155]">Frekuensi perjalanan</label>
              <select
                value={frequencyPerWeek}
                onChange={(e) => setFrequencyPerWeek(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0f172a] focus:border-[#176b4d] focus:outline-none"
              >
                <option value={2}>2 kali perjalanan per minggu</option>
                <option value={3}>3 kali perjalanan per minggu</option>
                <option value={5}>5 kali perjalanan per minggu</option>
                <option value={10}>10 kali perjalanan per minggu</option>
              </select>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleRecordJourney}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b4d] px-4 py-3 text-xs font-bold text-white hover:bg-[#12563e] disabled:opacity-60"
            >
              <span>{saving ? 'Mencatat...' : 'Hitung Emisi'}</span>
              <span aria-hidden="true">→</span>
            </button>

            {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                {notice}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-[#e2e8df] bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#64748b]">
                HASIL ESTIMASI SIMULASI
              </span>
              <span className="text-xs font-semibold text-[#475569]">
                {EMISSION_FACTORS[mode].label} · {calc.weeklyKm} km per minggu
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-black text-[#0f172a]">
                {calc.selectedKg.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-sm font-bold text-[#475569]">kg CO2 / minggu</span>
            </div>

            <div className="mt-6 border-t border-[#edf2eb] pt-5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#334155]">
                Bandingkan moda untuk jarak yang sama ({calc.weeklyKm} km/minggu)
              </h3>

              <div className="mt-4 space-y-3.5">
                {[
                  { label: 'Sepeda motor', val: calc.motorKg, color: '#64748b' },
                  { label: 'Mobil pribadi', val: calc.mobilKg, color: '#d97706' },
                  { label: 'Trans Metro Deli', val: calc.busKg, color: '#176b4d' },
                ].map((row) => {
                  const pct = Math.min(100, Math.round((row.val / calc.maxKg) * 100))
                  return (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs font-bold text-[#0f172a]">
                        <span>{row.label}</span>
                        <span>{row.val.toFixed(2).replace('.', ',')} kg</span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#eef2ee]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#cbe2d6] bg-[#eef8f3] p-5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#176b4d]">
                POTENSI HEMAT EMISI
              </div>
              <div className="mt-2 text-2xl font-black text-[#0f3d2e]">
                {calc.savedFromCarKg.toFixed(2).replace('.', ',')} kg CO2 / minggu ({calc.savedPercent}%)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#295241]">
                Jika mengganti mobil pribadi dengan bus pada perjalanan yang sama.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl bg-[#0f3d2e] p-5 text-white">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  UBAH ESTIMASI JADI AKSI NYATA
                </div>
                <p className="mt-2 text-xs leading-relaxed text-emerald-100/90">
                  Uji kebiasaan naik transportasi umum melalui tantangan mingguan dan kumpulkan Eco
                  Points.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('challenges')}
                className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#f5c84c] px-4 py-2 text-xs font-extrabold text-[#0f291e] hover:bg-[#eab934]"
              >
                <span>Coba Tantangan Mobilitas</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[#64748b]">
            Faktor bersifat ilustratif; emisi aktual dipengaruhi kendaraan, energi, dan tingkat
            keterisian.
          </p>
        </div>
      </div>
    </div>
  )
}
