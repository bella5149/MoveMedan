import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import RouteManager from './RouteManager'

export const dynamic = 'force-dynamic'

export default async function RutePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') redirect('/')

  const { data: routes, error } = await supabase
    .from('routes')
    .select(
      'id, route_code, route_name, origin, destination, description, estimated_duration, is_active, created_at',
    )
    .order('route_code')

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
        <div>
          <Link href="/admin" className="text-xs text-slate-500 hover:text-[#176b4d]">
            MoveMedan / Administration
          </Link>
          <h1 className="mt-1 text-xl font-bold">Manajemen Rute</h1>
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
          <h2 className="mt-2 text-2xl font-bold">Kelola Rute dan Koridor</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Tambahkan, perbarui, dan kelola informasi koridor transportasi,
            termasuk titik asal, tujuan, estimasi durasi, dan status operasional.
          </p>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            Gagal memuat data rute: {error.message}
          </div>
        ) : (
          <RouteManager initialRoutes={routes ?? []} />
        )}
      </main>
    </div>
  )
}
