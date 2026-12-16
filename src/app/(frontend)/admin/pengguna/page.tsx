
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import UsersTable from './UsersTable'

export const dynamic = 'force-dynamic'

const menu = [
  { label: 'Dashboard', href: '/admin', icon: '▦' },
  { label: 'Verifikasi Perjalanan', href: '/admin/verifikasi', icon: '✓' },
  { label: 'QR Code Halte', href: '/admin/qr-halte', icon: '▧' },
  { label: 'Pengguna', href: '/admin/pengguna', icon: '♙' },
]

export default async function UsersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f8f5]">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#193e30]">
            Login diperlukan
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Silakan login untuk mengakses halaman ini.
          </p>
          <Link href="/" className="mt-5 inline-block rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    )
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', user.id)
    .maybeSingle()

  if (profile?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f8f5] p-6">
        <div className="rounded-2xl border border-[#e2e8dc] bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#193e30]">
            Akses Ditolak
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            Halaman ini hanya dapat diakses oleh administrator.
          </p>
          <Link href="/" className="mt-6 inline-block rounded-xl bg-[#176b4d] px-5 py-3 text-sm font-semibold text-white">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    )
  }

  const { data: users, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, level, eco_points')
    .order('full_name', { ascending: true })

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-[#e2e8dc] bg-white p-5 lg:flex lg:flex-col">
          <Link href="/" className="mb-10 flex items-center gap-2 text-xl font-extrabold">
            <span className="rounded-xl bg-[#176b4d] p-2 text-white">♧</span>
            <span>Move<span className="text-[#176b4d]">Medan.</span></span>
          </Link>

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Administration
          </p>

          <nav className="space-y-2">
            {menu.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  item.href === '/admin/pengguna'
                    ? 'bg-[#eaf2df] text-[#176b4d]'
                    : 'text-slate-600 hover:bg-[#f5f8f5]'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl bg-[#eaf2df] p-4">
            <p className="text-sm font-semibold">MoveMedan Admin</p>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Kelola aktivitas dan dukung mobilitas hijau Kota Medan.
            </p>
            <Link href="/" className="mt-4 block text-sm font-semibold text-[#176b4d]">
              ← Kembali ke website
            </Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
            <div>
              <p className="text-xs text-slate-500">
                MoveMedan / Administration
              </p>
              <h1 className="mt-1 text-xl font-bold">
                Manajemen Pengguna
              </h1>
            </div>

            <div className="text-right">
              <p className="text-sm font-semibold">
                {profile.full_name || 'Administrator'}
              </p>
              <p className="text-xs text-[#176b4d]">Administrator</p>
            </div>
          </header>

          <div className="p-6 lg:p-10">
            <div className="mb-8">
              <span className="rounded-full bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d]">
                MOVE MEDAN MANAGEMENT
              </span>

              <h2 className="mt-4 text-3xl font-bold tracking-tight">
                Data Pengguna
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Pantau akun, level, dan pencapaian Eco Points pengguna MoveMedan.
              </p>
            </div>

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
                <p className="text-sm text-slate-500">Total Pengguna</p>
                <p className="mt-3 text-3xl font-bold text-[#176b4d]">
                  {users?.length ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
                <p className="text-sm text-slate-500">Administrator</p>
                <p className="mt-3 text-3xl font-bold text-[#176b4d]">
                  {users?.filter((item) => item.role === 'admin').length ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e2e8dc] bg-white p-5">
                <p className="text-sm text-slate-500">Pengguna Aktif</p>
                <p className="mt-3 text-3xl font-bold text-[#176b4d]">
                  {users?.filter((item) => item.role === 'user').length ?? 0}
                </p>
              </div>
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                Gagal mengambil data pengguna: {error.message}
              </div>
            ) : (
              <UsersTable users={users ?? []} />
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
