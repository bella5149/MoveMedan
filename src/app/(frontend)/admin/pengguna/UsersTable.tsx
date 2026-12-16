
'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

type User = {
  id: string
  full_name: string | null
  email: string | null
  role: string | null
  level: number | null
  eco_points: number | null
}

export default function UsersTable({ users }: { users: User[] }) {
  const [search, setSearch] = useState('')

  const filteredUsers = useMemo(() => {
    const keyword = search.toLowerCase().trim()

    if (!keyword) return users

    return users.filter((user) =>
      `${user.full_name ?? ''} ${user.email ?? ''} ${user.role ?? ''}`
        .toLowerCase()
        .includes(keyword)
    )
  }, [users, search])

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e2e8dc] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#e2e8dc] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold">Daftar Pengguna</h3>
          <p className="mt-1 text-sm text-slate-500">
            {filteredUsers.length} pengguna ditemukan
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nama atau email..."
          className="w-full rounded-xl border border-[#dce5d9] px-4 py-3 text-sm outline-none transition focus:border-[#176b4d] sm:max-w-xs"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-[#f5f8f5] text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-6 py-4">Pengguna</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Level</th>
              <th className="px-6 py-4">Eco Points</th>
              <th className="px-6 py-4">Detail</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#edf1eb]">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="transition hover:bg-[#f5f8f5]">
                <td className="px-6 py-4">
                  <p className="font-semibold text-[#193e30]">
                    {user.full_name || 'Tanpa nama'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {user.email || '-'}
                  </p>
                </td>

                <td className="px-6 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    user.role === 'admin'
                      ? 'bg-[#eaf2df] text-[#176b4d]'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {user.role || 'user'}
                  </span>
                </td>

                <td className="px-6 py-4 font-medium">
                  {user.level ?? 1}
                </td>

                <td className="px-6 py-4 font-semibold text-[#176b4d]">
                  {(user.eco_points ?? 0).toLocaleString('id-ID')} Poin
                </td>

                <td className="px-6 py-4">
                  <Link
                    href={`/admin/pengguna/${user.id}`}
                    className="inline-flex rounded-lg bg-[#eaf2df] px-3 py-2 text-xs font-semibold text-[#176b4d] hover:bg-[#dcebd0]"
                  >
                    Lihat Detail →
                  </Link>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                  Pengguna tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
