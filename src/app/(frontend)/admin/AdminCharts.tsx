'use client'

type DailyData = { date: string; label: string; total: number }
type StatusData = { label: string; value: number; color: string }

export default function AdminCharts({
  dailyData,
  statusData,
}: {
  dailyData: DailyData[]
  statusData: StatusData[]
}) {
  const maxDaily = Math.max(...dailyData.map((item) => item.total), 1)
  const totalSubmissions = statusData.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl border border-[#e2e8dc] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="font-bold text-[#193e30]">Aktivitas Perjalanan</h4>
            <p className="mt-1 text-sm text-slate-500">
              Jumlah perjalanan tercatat dalam 7 hari terakhir.
            </p>
          </div>
          <span className="rounded-full bg-[#eaf2df] px-3 py-1 text-xs font-semibold text-[#176b4d]">
            7 hari
          </span>
        </div>

        {dailyData.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-400">
            Belum ada data perjalanan.
          </p>
        ) : (
          <div className="mt-8 flex h-52 items-end justify-between gap-2 sm:gap-4">
            {dailyData.map((item) => {
              const height = item.total === 0
                ? 4
                : Math.max((item.total / maxDaily) * 100, 8)

              return (
                <div key={item.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <span className="mb-2 text-xs font-semibold text-[#176b4d]">
                    {item.total}
                  </span>
                  <div className="flex h-36 w-full items-end justify-center">
                    <div
                      className="w-full max-w-10 rounded-t-lg bg-[#176b4d] transition-all"
                      style={{ height: `${height}%` }}
                      title={`${item.label}: ${item.total} perjalanan`}
                    />
                  </div>
                  <span className="mt-3 text-center text-[10px] text-slate-500 sm:text-xs">
                    {item.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        <div className="mt-5 border-t border-[#e2e8dc] pt-4">
          <p className="text-xs text-slate-400">Sumber: tabel challenge_journeys</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e2e8dc] bg-white p-5 sm:p-6">
        <h4 className="font-bold text-[#193e30]">Status Pengajuan</h4>
        <p className="mt-1 text-sm text-slate-500">
          Perbandingan seluruh pengajuan verifikasi perjalanan.
        </p>

        <div className="mt-8">
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
            {totalSubmissions > 0 ? statusData.map((item) => (
              <div
                key={item.label}
                style={{
                  width: `${(item.value / totalSubmissions) * 100}%`,
                  backgroundColor: item.color,
                }}
                title={`${item.label}: ${item.value}`}
              />
            )) : <div className="h-full w-full bg-slate-200" />}
          </div>

          <div className="mt-8 space-y-5">
            {statusData.map((item) => {
              const percentage = totalSubmissions > 0
                ? Math.round((item.value / totalSubmissions) * 100)
                : 0

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-slate-600">{item.label}</span>
                    </div>
                    <span className="text-sm font-semibold text-[#193e30]">
                      {item.value} <span className="font-normal text-slate-400">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${percentage}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="mt-8 border-t border-[#e2e8dc] pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Total pengajuan</span>
            <span className="text-lg font-bold text-[#176b4d]">{totalSubmissions}</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Sumber: tabel challenge_submissions
          </p>
        </div>
      </section>
    </div>
  )
}
