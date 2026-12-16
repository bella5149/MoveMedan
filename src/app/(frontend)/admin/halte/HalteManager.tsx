'use client'

import { useMemo, useState } from 'react'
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

type Props = {
  routes: Route[]
  initialStops: Stop[]
}

type StopForm = {
  route_id: string
  stop_name: string
  address: string
  stop_order: string
}

const emptyForm: StopForm = {
  route_id: '',
  stop_name: '',
  address: '',
  stop_order: '1',
}

export default function HalteManager({ routes, initialStops }: Props) {
  const [stops, setStops] = useState<Stop[]>(initialStops)
  const [form, setForm] = useState<StopForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filterRoute, setFilterRoute] = useState('all')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const supabase = createClient()

  const filteredStops = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return [...stops]
      .filter(stop => filterRoute === 'all' || stop.route_id === filterRoute)
      .filter(stop => {
        if (!keyword) return true
        const route = routes.find(item => item.id === stop.route_id)
        return (
          stop.stop_name.toLowerCase().includes(keyword) ||
          (stop.address ?? '').toLowerCase().includes(keyword) ||
          (route?.route_code ?? '').toLowerCase().includes(keyword)
        )
      })
      .sort((a, b) => {
        const routeA = routes.find(item => item.id === a.route_id)?.route_code ?? ''
        const routeB = routes.find(item => item.id === b.route_id)?.route_code ?? ''
        return routeA.localeCompare(routeB) || a.stop_order - b.stop_order
      })
  }, [stops, routes, search, filterRoute])

  const resetForm = () => {
    setForm({
      ...emptyForm,
      route_id: routes[0]?.id ?? '',
      stop_order: String(
        Math.max(0, ...stops.map(stop => stop.stop_order)) + 1,
      ),
    })
    setEditingId(null)
  }

  const startEdit = (stop: Stop) => {
    setForm({
      route_id: stop.route_id,
      stop_name: stop.stop_name,
      address: stop.address ?? '',
      stop_order: String(stop.stop_order),
    })
    setEditingId(stop.id)
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.route_id || !form.stop_name.trim()) {
      setError('Pilih koridor dan isi nama halte terlebih dahulu.')
      return
    }

    const order = Number(form.stop_order)
    if (!Number.isInteger(order) || order < 1) {
      setError('Urutan halte harus berupa bilangan bulat minimal 1.')
      return
    }

    setSaving(true)

    const payload = {
      route_id: form.route_id,
      stop_name: form.stop_name.trim(),
      address: form.address.trim() || null,
      stop_order: order,
    }

    try {
      if (editingId) {
        const { data, error: updateError } = await supabase
          .from('bus_stops')
          .update(payload)
          .eq('id', editingId)
          .select('id, route_id, stop_name, address, stop_order')
          .single()

        if (updateError) throw updateError
        setStops(current =>
          current.map(stop => (stop.id === editingId ? data : stop)),
        )
        setSuccess('Data halte berhasil diperbarui.')
      } else {
        const { data, error: insertError } = await supabase
          .from('bus_stops')
          .insert(payload)
          .select('id, route_id, stop_name, address, stop_order')
          .single()

        if (insertError) throw insertError
        setStops(current => [...current, data])
        setSuccess('Halte baru berhasil ditambahkan.')
      }

      resetForm()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyimpan data halte.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (stop: Stop) => {
    const confirmed = window.confirm(
      `Hapus halte "${stop.stop_name}"? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!confirmed) return

    setDeletingId(stop.id)
    setError('')
    setSuccess('')

    try {
      const { error: deleteError } = await supabase
        .from('bus_stops')
        .delete()
        .eq('id', stop.id)

      if (deleteError) throw deleteError

      setStops(current => current.filter(item => item.id !== stop.id))
      if (editingId === stop.id) resetForm()
      setSuccess(`Halte "${stop.stop_name}" berhasil dihapus.`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Halte gagal dihapus. Periksa apakah halte masih digunakan oleh data QR atau perjalanan.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Total Halte</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">{stops.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Koridor Tersedia</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">{routes.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Hasil Pencarian</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">{filteredStops.length}</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <section className="rounded-2xl border border-[#e2e8dc] bg-white p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold">
            {editingId ? 'Edit Data Halte' : 'Tambah Halte Baru'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola nama, koridor, alamat, dan urutan halte.
          </p>
        </div>

        {routes.length === 0 ? (
          <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            Belum ada data koridor. Tambahkan koridor terlebih dahulu melalui menu Manajemen Rute.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-[#193e30]">
              Koridor
              <select
                value={form.route_id}
                onChange={event => setForm(current => ({ ...current, route_id: event.target.value }))}
                required
                className="mt-2 w-full rounded-xl border border-[#dce5d8] bg-white px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
              >
                <option value="">Pilih koridor</option>
                {routes.map(route => (
                  <option key={route.id} value={route.id}>
                    {route.route_code} - {route.route_name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-[#193e30]">
              Nama halte
              <input
                value={form.stop_name}
                onChange={event => setForm(current => ({ ...current, stop_name: event.target.value }))}
                required
                maxLength={150}
                placeholder="Contoh: Halte Lapangan Merdeka"
                className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
              />
            </label>

            <label className="block text-sm font-medium text-[#193e30]">
              Alamat / lokasi
              <input
                value={form.address}
                onChange={event => setForm(current => ({ ...current, address: event.target.value }))}
                maxLength={500}
                placeholder="Alamat atau keterangan lokasi (opsional)"
                className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
              />
            </label>

            <label className="block text-sm font-medium text-[#193e30]">
              Urutan halte
              <input
                type="number"
                min="1"
                step="1"
                value={form.stop_order}
                onChange={event => setForm(current => ({ ...current, stop_order: event.target.value }))}
                required
                className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
              />
            </label>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12573e] disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Halte'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-[#dce5d8] px-5 py-3 text-sm font-semibold text-[#193e30] hover:bg-[#f5f8f5]"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        )}
      </section>

      <section className="rounded-2xl border border-[#e2e8dc] bg-white p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Daftar Halte</h2>
          <p className="mt-1 text-sm text-slate-500">
            Data ini juga digunakan pada halaman rute dan pembuatan QR Code halte.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-2">
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Cari nama halte, alamat, atau kode koridor..."
            className="w-full rounded-xl border border-[#dce5d8] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
          />
          <select
            value={filterRoute}
            onChange={event => setFilterRoute(event.target.value)}
            className="w-full rounded-xl border border-[#dce5d8] bg-white px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
          >
            <option value="all">Semua koridor</option>
            {routes.map(route => (
              <option key={route.id} value={route.id}>
                {route.route_code} - {route.route_name}
              </option>
            ))}
          </select>
        </div>

        {filteredStops.length === 0 ? (
          <div className="rounded-xl bg-[#f5f8f5] p-10 text-center">
            <p className="font-semibold">Data halte tidak ditemukan</p>
            <p className="mt-2 text-sm text-slate-500">
              Coba ubah kata kunci atau filter koridor.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStops.map(stop => {
              const route = routes.find(item => item.id === stop.route_id)
              return (
                <div
                  key={stop.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#edf0e9] p-4"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf2df] font-bold text-[#176b4d]">
                      {stop.stop_order}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold">{stop.stop_name}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {route ? `${route.route_code} - ${route.route_name}` : 'Koridor tidak ditemukan'}
                        {stop.address ? ` • ${stop.address}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(stop)}
                      className="rounded-lg border border-[#dce5d8] px-3 py-2 text-sm font-semibold text-[#176b4d] hover:bg-[#f5f8f5]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(stop)}
                      disabled={deletingId !== null}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === stop.id ? 'Menghapus...' : 'Hapus'}
                    </button>
                  </div>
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
