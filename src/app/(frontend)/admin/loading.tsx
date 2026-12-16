export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#193e30]">
      <div className="flex min-h-screen">
        {/* Skeleton Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#e2e8dc] bg-white p-5 lg:flex lg:flex-col">
          <div className="mb-10 h-8 w-36 animate-pulse rounded-xl bg-[#eaf2df]" />
          <div className="space-y-2.5">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 w-full animate-pulse rounded-xl bg-[#f5f8f5]"
              />
            ))}
          </div>
          <div className="mt-auto h-28 w-full animate-pulse rounded-2xl bg-[#eaf2df]" />
        </aside>

        {/* Skeleton Main */}
        <main className="min-w-0 flex-1">
          <header className="flex min-h-20 items-center justify-between border-b border-[#e2e8dc] bg-white px-6 lg:px-10">
            <div className="space-y-2">
              <div className="h-3 w-32 animate-pulse rounded bg-slate-200" />
              <div className="h-6 w-44 animate-pulse rounded bg-[#eaf2df]" />
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden h-9 w-28 animate-pulse rounded-lg bg-slate-100 sm:block" />
              <div className="h-9 w-20 animate-pulse rounded-xl bg-slate-200" />
            </div>
          </header>

          <div className="p-6 lg:p-10">
            <div className="mb-8 space-y-3">
              <div className="h-6 w-44 animate-pulse rounded-full bg-[#eaf2df]" />
              <div className="h-9 w-72 animate-pulse rounded-xl bg-slate-200" />
              <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-36 animate-pulse rounded-2xl border border-[#e2e8dc] bg-white p-5"
                />
              ))}
            </div>

            <div className="mt-8 h-64 animate-pulse rounded-2xl border border-[#e2e8dc] bg-white p-6" />
          </div>
        </main>
      </div>
    </div>
  )
}
