import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import HalteManager from './HalteManager'

export const dynamic = 'force-dynamic'

export default async function HaltePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/')

  const [profileRes, routesRes, stopsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single(),
    supabase
      .from('routes')
      .select('id, route_code, route_name')
      .order('route_code'),
    supabase
      .from('bus_stops')
      .select('id, route_id, stop_name, address, stop_order')
      .order('stop_order'),
  ])

  const profile = profileRes.data
  if (profile?.role !== 'admin') redirect('/')

  const routes = routesRes.data
  const routeError = routesRes.error
  const stops = stopsRes.data
  const stopError = stopsRes.error

  const errorMessage = routeError?.message || stopError?.message

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
        <div>
          <Link href="/admin" className="text-xs text-slate-500 hover:text-[#176b4d]">
            MoveMedan / Administration
          </Link>
          <h1 className="mt-1 text-xl font-bold">Manajemen Halte</h1>
        </div>

        <Link
          href="/admin"
          className="rounded-xl border border-[#dce5d8] px-4 py-2 text-sm font-medium hover:bg-[#f5f8f5]"
        >
          ← Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6 lg:p-10">
        <div>
          <p className="text-sm font-semibold text-[#176b4d]">DATA TRANSPORTASI</p>
          <h2 className="mt-2 text-2xl font-bold">Kelola Halte</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Tambahkan, perbarui, dan hapus data halte pada setiap koridor.
            Data yang dikelola di sini digunakan pada halaman rute dan fitur QR Code halte.
          </p>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Gagal memuat data halte atau koridor: {errorMessage}
          </div>
        ) : (
          <HalteManager routes={routes ?? []} initialStops={stops ?? []} />
        )}
      </main>
    </div>
  )
}
