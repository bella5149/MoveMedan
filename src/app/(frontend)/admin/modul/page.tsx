
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import ModuleManager from './ModuleManager'

export const dynamic = 'force-dynamic'

export default async function AdminModulesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <AccessDenied message="Silakan login terlebih dahulu." />
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (error || profile?.role !== 'admin') {
    return (
      <AccessDenied message="Halaman ini hanya dapat diakses administrator." />
    )
  }

  return <ModuleManager />
}

function AccessDenied({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f8f5] p-6">
      <div className="w-full max-w-lg rounded-2xl border border-[#e2e8dc] bg-white p-8">
        <h1 className="text-2xl font-bold text-[#193e30]">
          Akses Ditolak
        </h1>
        <p className="mt-3 text-sm text-slate-600">{message}</p>
        <Link
          href="/admin"
          className="mt-6 inline-block rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  )
}
