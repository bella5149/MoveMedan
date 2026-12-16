
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import QRHalteManager from './QRHalteManager'

export const dynamic = 'force-dynamic'

export default async function QRHaltePage() {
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
          <Link href="/admin" className="text-xs text-slate-500">
            MoveMedan / Administration
          </Link>
          <h1 className="mt-1 text-xl font-bold">QR Code Halte</h1>
        </div>

        <Link
          href="/admin"
          className="rounded-xl border border-[#dce5d8] px-4 py-2 text-sm font-medium"
        >
          ← Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-6 lg:p-10">
        <div className="mb-8">
          <span className="rounded-full bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d]">
            QR CODE MANAGEMENT
          </span>

          <h2 className="mt-4 text-3xl font-bold">
            Manajemen QR Code Halte
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Buat QR Code unik untuk setiap halte. QR Code digunakan
            pengguna sebagai salah satu bukti perjalanan dalam
            menyelesaikan tantangan MoveMedan.
          </p>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <h3 className="font-bold">Gagal mengambil data halte</h3>
            <p className="mt-2">{errorMessage}</p>
          </div>
        ) : (
          <QRHalteManager
            routes={routes ?? []}
            stops={stops ?? []}
          />
        )}
      </main>
    </div>
  )
}
