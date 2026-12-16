
'use client'

import { useState } from 'react'
import QRCode from 'qrcode'
import { createClient } from '@/lib/supabase/client'

type Route = {
  id: string
  route_code: string
  route_name: string
}

type Stop = {
  id: string
  route_id: string
  stop_name: string
  address: string | null
  stop_order: number
}

type GeneratedQR = {
  stopId: string
  stopName: string
  routeCode: string
  image: string
  createdAt: string
}

type Props = {
  routes: Route[]
  stops: Stop[]
}

export default function QRHalteManager({ routes, stops }: Props) {
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [generated, setGenerated] = useState<GeneratedQR | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [selectedRoute, setSelectedRoute] = useState('all')

  const handleGenerate = async (stop: Stop, routeCode: string) => {
    const confirmation = window.confirm(
      `Buat QR Code baru untuk halte ${stop.stop_name}?`
    )

    if (!confirmation) return

    setLoadingId(stop.id)
    setError('')
    setSuccess('')
    setGenerated(null)

    try {
      const supabase = createClient()

      const { data, error: rpcError } = await supabase.rpc(
        'admin_create_stop_qr_code',
        {
          p_stop_id: stop.id,
          p_expires_at: null,
        }
      )

      if (rpcError) throw rpcError

      const result = Array.isArray(data) ? data[0] : data

      if (!result?.qr_token) {
        throw new Error('Token QR Code tidak berhasil dibuat.')
      }

      const image = await QRCode.toDataURL(result.qr_token, {
        width: 500,
        margin: 3,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#193e30',
          light: '#ffffff',
        },
      })

      setGenerated({
        stopId: stop.id,
        stopName: stop.stop_name,
        routeCode,
        image,
        createdAt: new Date().toLocaleString('id-ID'),
      })

      setSuccess(`QR Code halte ${stop.stop_name} berhasil dibuat.`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat membuat QR Code.'
      )
    } finally {
      setLoadingId(null)
    }
  }

  const downloadQR = () => {
    if (!generated) return

    const link = document.createElement('a')
    link.href = generated.image
    link.download = `QR-${generated.routeCode}-${generated.stopName
      .replace(/[^a-zA-Z0-9]/g, '-')
      .toLowerCase()}.png`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const filteredStops = stops.filter(stop => {
    const route = routes.find(item => item.id === stop.route_id)

    const matchesRoute =
      selectedRoute === 'all' || stop.route_id === selectedRoute

    const matchesSearch = stop.stop_name
      .toLowerCase()
      .includes(search.toLowerCase())

    return route && matchesRoute && matchesSearch
  })

  const getRoute = (routeId: string) => {
    return routes.find(route => route.id === routeId)
  }

  return (
    <div className="space-y-6">
      {/* Statistik */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Total Koridor</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">
            {routes.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Total Halte</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">
            {stops.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">QR Dibuat Sesi Ini</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">
            {generated ? 1 : 0}
          </p>
        </div>
      </div>

      {/* Informasi */}
      <div className="rounded-2xl border border-[#dce9d9] bg-[#eaf2df] p-5">
        <h3 className="font-bold text-[#176b4d]">
          Informasi Keamanan QR Code
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Setiap QR Code memiliki token unik yang disimpan dalam bentuk
          hash di database. Token asli hanya tersedia saat QR Code dibuat.
          Segera unduh dan simpan QR Code setelah berhasil dibuat.
        </p>
      </div>

      {/* Hasil QR */}
      {generated && (
        <div className="rounded-2xl border border-[#dce9d9] bg-white p-6">
          <div className="grid gap-6 md:grid-cols-[260px_1fr] md:items-center">
            <div className="rounded-2xl bg-[#f5f8f5] p-4">
              <img
                src={generated.image}
                alt={`QR Code ${generated.stopName}`}
                className="mx-auto w-full max-w-[230px]"
              />
            </div>

            <div>
              <span className="rounded-full bg-green-100 px-3 py-2 text-xs font-semibold text-green-700">
                QR CODE BERHASIL DIBUAT
              </span>

              <h3 className="mt-4 text-2xl font-bold">
                {generated.stopName}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Koridor {generated.routeCode}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Dibuat: {generated.createdAt}
              </p>

              <button
                onClick={downloadQR}
                className="mt-5 rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12573e]"
              >
                ↓ Unduh QR Code
              </button>

              <p className="mt-3 text-xs leading-5 text-amber-700">
                Penting: unduh QR Code sekarang. Token asli tidak dapat
                diambil kembali dari database setelah halaman dimuat ulang.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Notifikasi */}
      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Daftar halte */}
      <section className="rounded-2xl border border-[#e2e8dc] bg-white p-6">
        <div className="mb-6">
          <h3 className="text-xl font-bold">Daftar Halte</h3>
          <p className="mt-1 text-sm text-slate-500">
            Pilih halte untuk membuat QR Code.
          </p>
        </div>

        <div className="mb-6 grid gap-3 md:grid-cols-2">
          <input
            type="text"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Cari nama halte..."
            className="w-full rounded-xl border border-[#dce5d8] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
          />

          <select
            value={selectedRoute}
            onChange={event => setSelectedRoute(event.target.value)}
            className="w-full rounded-xl border border-[#dce5d8] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
          >
            <option value="all">Semua Koridor</option>

            {routes.map(route => (
              <option key={route.id} value={route.id}>
                {route.route_code} - {route.route_name}
              </option>
            ))}
          </select>
        </div>

        {filteredStops.length === 0 ? (
          <div className="rounded-xl bg-[#f5f8f5] p-10 text-center">
            <p className="font-semibold">Halte tidak ditemukan</p>
            <p className="mt-2 text-sm text-slate-500">
              Coba ubah pencarian atau filter koridor.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStops.map((stop, index) => {
              const route = getRoute(stop.route_id)
              const isLoading = loadingId === stop.id

              return (
                <div
                  key={stop.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#edf0e9] p-4 hover:bg-[#f9fbf8]"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf2df] font-bold text-[#176b4d]">
                      {stop.stop_order ?? index + 1}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-semibold">
                        {stop.stop_name}
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        Koridor {route?.route_code ?? '-'}
                        {stop.address ? ` • ${stop.address}` : ''}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      handleGenerate(stop, route?.route_code ?? 'UNKNOWN')
                    }
                    disabled={loadingId !== null}
                    className="rounded-xl bg-[#176b4d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12573e] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading ? 'Membuat...' : '▦ Buat QR Code'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <p className="mt-5 text-xs text-slate-400">
          Menampilkan {filteredStops.length} dari {stops.length} halte.
        </p>
      </section>
    </div>
  )
}
