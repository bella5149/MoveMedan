'use client'

import { useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Route = {
  id: string
  route_code: string
  route_name: string
  origin: string
  destination: string
  description: string | null
  estimated_duration: number | null
  is_active: boolean
  created_at: string | null
}

type RouteForm = {
  route_code: string
  route_name: string
  origin: string
  destination: string
  description: string
  estimated_duration: string
  is_active: boolean
}

const emptyForm: RouteForm = {
  route_code: '',
  route_name: '',
  origin: '',
  destination: '',
  description: '',
  estimated_duration: '',
  is_active: true,
}

type Props = {
  initialRoutes: Route[]
}

export default function RouteManager({ initialRoutes }: Props) {
  const [routes, setRoutes] = useState<Route[]>(initialRoutes)
  const [form, setForm] = useState<RouteForm>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const supabase = createClient()

  const filteredRoutes = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return [...routes]
      .filter(route => {
        if (statusFilter === 'active') return route.is_active
        if (statusFilter === 'inactive') return !route.is_active
        return true
      })
      .filter(route => {
        if (!keyword) return true
        return [
          route.route_code,
          route.route_name,
          route.origin,
          route.destination,
          route.description ?? '',
        ].some(value => value.toLowerCase().includes(keyword))
      })
      .sort((a, b) => a.route_code.localeCompare(b.route_code))
  }, [routes, search, statusFilter])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const startEdit = (route: Route) => {
    setForm({
      route_code: route.route_code,
      route_name: route.route_name,
      origin: route.origin,
      destination: route.destination,
      description: route.description ?? '',
      estimated_duration:
        route.estimated_duration === null ? '' : String(route.estimated_duration),
      is_active: route.is_active,
    })
    setEditingId(route.id)
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !form.route_code.trim() ||
      !form.route_name.trim() ||
      !form.origin.trim() ||
      !form.destination.trim()
    ) {
      setError('Kode rute, nama rute, titik asal, dan tujuan wajib diisi.')
      return
    }

    const durationValue = form.estimated_duration.trim()
    const duration = durationValue === '' ? null : Number(durationValue)

    if (
      duration !== null &&
      (!Number.isInteger(duration) || duration < 1)
    ) {
      setError('Estimasi durasi harus berupa bilangan bulat minimal 1 menit.')
      return
    }

    setSaving(true)

    const payload = {
      route_code: form.route_code.trim(),
      route_name: form.route_name.trim(),
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      description: form.description.trim() || null,
      estimated_duration: duration,
      is_active: form.is_active,
    }

    try {
      if (editingId) {
        const { data, error: updateError } = await supabase
          .from('routes')
          .update(payload)
          .eq('id', editingId)
          .select(
            'id, route_code, route_name, origin, destination, description, estimated_duration, is_active, created_at',
          )
          .single()

        if (updateError) throw updateError

        setRoutes(current =>
          current.map(route => (route.id === editingId ? data : route)),
        )
        setSuccess('Data rute berhasil diperbarui.')
      } else {
        const { data, error: insertError } = await supabase
          .from('routes')
          .insert(payload)
          .select(
            'id, route_code, route_name, origin, destination, description, estimated_duration, is_active, created_at',
          )
          .single()

        if (insertError) throw insertError

        setRoutes(current => [...current, data])
        setSuccess('Rute baru berhasil ditambahkan.')
      }

      resetForm()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat menyimpan data rute.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (route: Route) => {
    const { count, error: countError } = await supabase
      .from('bus_stops')
      .select('id', { count: 'exact', head: true })
      .eq('route_id', route.id)

    if (countError) {
      setError(`Gagal memeriksa halte yang terhubung: ${countError.message}`)
      return
    }

    if ((count ?? 0) > 0) {
      setError(
        `Rute ${route.route_code} belum dapat dihapus karena masih memiliki ${count} halte. Pindahkan atau hapus data halte terkait terlebih dahulu.`,
      )
      return
    }

    const confirmed = window.confirm(
      `Hapus rute "${route.route_code} - ${route.route_name}"? Tindakan ini tidak dapat dibatalkan.`,
    )
    if (!confirmed) return

    setDeletingId(route.id)
    setError('')
    setSuccess('')

    try {
      const { error: deleteError } = await supabase
        .from('routes')
        .delete()
        .eq('id', route.id)

      if (deleteError) throw deleteError

      setRoutes(current => current.filter(item => item.id !== route.id))
      if (editingId === route.id) resetForm()
      setSuccess(`Rute ${route.route_code} berhasil dihapus.`)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Rute gagal dihapus. Periksa apakah masih ada data yang terhubung.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const activeCount = routes.filter(route => route.is_active).length
  const inactiveCount = routes.length - activeCount

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Total Rute</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">{routes.length}</p>
        </div>
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Rute Aktif</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
          <p className="text-sm text-slate-500">Rute Tidak Aktif</p>
          <p className="mt-3 text-3xl font-bold text-[#176b4d]">{inactiveCount}</p>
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
            {editingId ? 'Edit Data Rute' : 'Tambah Rute Baru'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola informasi koridor transportasi yang tersedia di MoveMedan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-[#193e30]">
            Kode rute
            <input
              value={form.route_code}
              onChange={event => setForm(current => ({ ...current, route_code: event.target.value }))}
              required
              maxLength={30}
              placeholder="Contoh: K1"
              className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
            />
          </label>

          <label className="block text-sm font-medium text-[#193e30]">
            Nama rute
            <input
              value={form.route_name}
              onChange={event => setForm(current => ({ ...current, route_name: event.target.value }))}
              required
              maxLength={150}
              placeholder="Contoh: Koridor Medan - Binjai"
              className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
            />
          </label>

          <label className="block text-sm font-medium text-[#193e30]">
            Titik asal
            <input
              value={form.origin}
              onChange={event => setForm(current => ({ ...current, origin: event.target.value }))}
              required
              maxLength={150}
              placeholder="Contoh: Lapangan Merdeka"
              className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
            />
          </label>

          <label className="block text-sm font-medium text-[#193e30]">
            Titik tujuan
            <input
              value={form.destination}
              onChange={event => setForm(current => ({ ...current, destination: event.target.value }))}
              required
              maxLength={150}
              placeholder="Contoh: Terminal Binjai"
              className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
            />
          </label>

          <label className="block text-sm font-medium text-[#193e30]">
            Estimasi durasi (menit)
            <input
              type="number"
              min="1"
              step="1"
              value={form.estimated_duration}
              onChange={event => setForm(current => ({ ...current, estimated_duration: event.target.value }))}
              placeholder="Opsional"
              className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
            />
          </label>

          <label className="block text-sm font-medium text-[#193e30]">
            Status rute
            <span className="mt-2 flex min-h-[50px] items-center gap-3 rounded-xl border border-[#dce5d8] px-4 py-3">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={event => setForm(current => ({ ...current, is_active: event.target.checked }))}
                className="h-4 w-4 accent-[#176b4d]"
              />
              <span className="font-normal">Rute aktif dan tersedia</span>
            </span>
          </label>

          <label className="block text-sm font-medium text-[#193e30] md:col-span-2">
            Deskripsi
            <textarea
              value={form.description}
              onChange={event => setForm(current => ({ ...current, description: event.target.value }))}
              rows={3}
              maxLength={2000}
              placeholder="Keterangan tambahan tentang rute (opsional)"
              className="mt-2 w-full rounded-xl border border-[#dce5d8] px-4 py-3 font-normal outline-none focus:border-[#176b4d]"
            />
          </label>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12573e] disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Rute'}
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
      </section>

      <section className="rounded-2xl border border-[#e2e8dc] bg-white p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Daftar Rute</h2>
          <p className="mt-1 text-sm text-slate-500">
            Rute yang dikelola di sini terhubung dengan data halte.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-2">
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Cari kode, nama, asal, atau tujuan rute..."
            className="w-full rounded-xl border border-[#dce5d8] px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
          />
          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
            className="w-full rounded-xl border border-[#dce5d8] bg-white px-4 py-3 text-sm outline-none focus:border-[#176b4d]"
          >
            <option value="all">Semua status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Tidak aktif</option>
          </select>
        </div>

        {filteredRoutes.length === 0 ? (
          <div className="rounded-xl bg-[#f5f8f5] p-10 text-center">
            <p className="font-semibold">Data rute tidak ditemukan</p>
            <p className="mt-2 text-sm text-slate-500">
              Coba ubah kata kunci atau filter status.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRoutes.map(route => (
              <div
                key={route.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#edf0e9] p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#eaf2df] px-3 py-1 text-sm font-bold text-[#176b4d]">
                      {route.route_code}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${route.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {route.is_active ? 'Aktif' : 'Tidak aktif'}
                    </span>
                  </div>
                  <h3 className="mt-2 font-semibold">{route.route_name}</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {route.origin} → {route.destination}
                  </p>
                  {route.estimated_duration !== null && (
                    <p className="mt-1 text-xs text-slate-400">
                      Estimasi {route.estimated_duration} menit
                    </p>
                  )}
                  {route.description && (
                    <p className="mt-2 text-sm leading-5 text-slate-500">
                      {route.description}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(route)}
                    className="rounded-lg border border-[#dce5d8] px-3 py-2 text-sm font-semibold text-[#176b4d] hover:bg-[#f5f8f5]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(route)}
                    disabled={deletingId !== null}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === route.id ? 'Menghapus...' : 'Hapus'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-5 text-xs text-slate-400">
          Menampilkan {filteredRoutes.length} dari {routes.length} rute.
        </p>
      </section>
    </div>
  )
}
