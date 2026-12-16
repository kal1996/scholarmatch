export function KpiSkeletonRow() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
        >
          <div className="flex items-start justify-between">
            <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
          </div>
          <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-200" />
          <div className="mt-2.5 h-3 w-36 animate-pulse rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs"
      aria-hidden="true"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
        <div className="space-y-2">
          <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
          <div className="h-3.5 w-32 animate-pulse rounded bg-slate-100" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>
      <div className="divide-y divide-[#E2E8F0] px-5">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-4 py-4">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="hidden sm:block h-4 w-24 animate-pulse rounded bg-slate-100" />
            <div className="hidden md:block h-4 w-20 animate-pulse rounded bg-slate-100" />
            <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />
            <div className="flex gap-2">
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:pl-64" aria-busy="true" aria-label="Loading administrator dashboard">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col border-r border-[#E2E8F0] bg-white p-5">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-8 space-y-2.5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-10 w-full animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
      <div className="border-b border-[#E2E8F0] bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="flex items-center gap-3">
            <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200" />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] space-y-6 p-6 sm:p-8">
        <KpiSkeletonRow />
        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="h-64 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
          <div className="h-64 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
        </div>
        <TableSkeleton rows={5} />
      </div>
    </div>
  );
}
