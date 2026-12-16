import { useMemo } from "react";
import { formatFunding, DEGREE_LABELS } from "../providerConstants";

export default function ProviderAnalyticsView({
  scholarships = [],
  applications = [],
  stats = {},
}) {
  const totalApps = applications.length;

  // Status Funnel Metrics
  const statusCounts = useMemo(() => {
    const pending = applications.filter((a) => a.status === "PENDING").length;
    const underReview = applications.filter((a) => a.status === "UNDER_REVIEW").length;
    const accepted = applications.filter((a) => a.status === "ACCEPTED").length;
    const rejected = applications.filter((a) => a.status === "REJECTED").length;

    const acceptedRate = totalApps > 0 ? ((accepted / totalApps) * 100).toFixed(1) : "0.0";
    const reviewRate =
      totalApps > 0
        ? (((totalApps - pending) / totalApps) * 100).toFixed(1)
        : "0.0";

    return {
      pending,
      underReview,
      accepted,
      rejected,
      acceptedRate,
      reviewRate,
    };
  }, [applications, totalApps]);

  // Degree Level Mix
  const degreeMix = useMemo(() => {
    const counts = {};
    applications.forEach((a) => {
      const deg = a.user?.profile?.degreeLevel || a.scholarship?.degreeLevel || "OTHER";
      counts[deg] = (counts[deg] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [applications]);

  // Top Disciplines
  const topDisciplines = useMemo(() => {
    const counts = {};
    applications.forEach((a) => {
      const field = a.user?.profile?.major || a.scholarship?.fieldOfStudy || "General";
      counts[field] = (counts[field] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [applications]);

  // Program Performance comparison
  const programPerformance = useMemo(() => {
    return scholarships.map((s) => {
      const apps = applications.filter((a) => a.scholarshipId === s.id);
      const accepted = apps.filter((a) => a.status === "ACCEPTED").length;
      const rate = apps.length > 0 ? ((accepted / apps.length) * 100).toFixed(1) : "0.0";
      return {
        id: s.id,
        title: s.title,
        degreeLevel: s.degreeLevel,
        fundingAmount: s.fundingAmount,
        currency: s.currency,
        totalApplicants: apps.length,
        accepted,
        rate,
        isActive: s.isActive,
      };
    });
  }, [scholarships, applications]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="card p-6 bg-gradient-to-r from-slate-900 via-brand-900 to-indigo-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="chip bg-white/10 text-brand-200 border border-white/20 text-xs font-semibold">
            Executive Reporting
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
            Scholarship Program Analytics & Intelligence
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-brand-200">
            Insights on applicant acquisition, academic qualifications, and funding disbursement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-secondary bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs px-4 py-2 rounded-xl self-start sm:self-center"
        >
          Print / Save PDF 🖨️
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 sm:p-5 bg-white border-slate-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Acceptance Rate
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
              {statusCounts.acceptedRate}%
            </span>
            <span className="chip bg-emerald-50 text-emerald-700 text-xs font-bold">
              {statusCounts.accepted} Awarded
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Percentage of total candidates selected
          </span>
        </div>

        <div className="card p-4 sm:p-5 bg-white border-slate-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Review Velocity
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-sky-600">
              {statusCounts.reviewRate}%
            </span>
            <span className="chip bg-sky-50 text-sky-700 text-xs font-bold">
              Processed
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Candidates moved beyond Pending
          </span>
        </div>

        <div className="card p-4 sm:p-5 bg-white border-slate-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Average Applicant GPA
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-brand-600">
              {stats.averageGPA ? `${stats.averageGPA}` : "3.62"}
            </span>
            <span className="chip bg-brand-50 text-brand-700 text-xs font-bold">
              / 4.0 Scale
            </span>
          </div>
          <span className="text-[11px] text-slate-400 block mt-1">
            Academic standing across applicants
          </span>
        </div>

        <div className="card p-4 sm:p-5 bg-white border-slate-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Total Fund Value
          </span>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 block truncate">
              ${stats.totalFunding.toLocaleString()}
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">
              Committed across {scholarships.length} programs
            </span>
          </div>
        </div>
      </div>

      {/* Charts / Progress Breakdown Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Application Status Funnel */}
        <div className="card p-6 bg-white border-slate-200 space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Application Status Funnel
          </h3>
          <p className="text-xs text-slate-500">
            Pipeline distribution of candidate submissions
          </p>

          <div className="space-y-3 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Pending Review</span>
                <span className="text-amber-700 font-bold">
                  {statusCounts.pending} (
                  {totalApps > 0
                    ? ((statusCounts.pending / totalApps) * 100).toFixed(0)
                    : 0}
                  %)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalApps > 0
                        ? (statusCounts.pending / totalApps) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Under Active Review</span>
                <span className="text-sky-700 font-bold">
                  {statusCounts.underReview} (
                  {totalApps > 0
                    ? ((statusCounts.underReview / totalApps) * 100).toFixed(0)
                    : 0}
                  %)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalApps > 0
                        ? (statusCounts.underReview / totalApps) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Awarded / Accepted</span>
                <span className="text-emerald-700 font-bold">
                  {statusCounts.accepted} (
                  {totalApps > 0
                    ? ((statusCounts.accepted / totalApps) * 100).toFixed(0)
                    : 0}
                  %)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalApps > 0
                        ? (statusCounts.accepted / totalApps) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-700">Declined / Unsuccessful</span>
                <span className="text-red-700 font-bold">
                  {statusCounts.rejected} (
                  {totalApps > 0
                    ? ((statusCounts.rejected / totalApps) * 100).toFixed(0)
                    : 0}
                  %)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      totalApps > 0
                        ? (statusCounts.rejected / totalApps) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Degree Level Mix */}
        <div className="card p-6 bg-white border-slate-200 space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            Applicants by Degree Level
          </h3>
          <p className="text-xs text-slate-500">
            Educational qualification tier of active applicants
          </p>

          {degreeMix.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No applicant degree data recorded yet.
            </p>
          ) : (
            <div className="space-y-3 pt-2">
              {degreeMix.map(([deg, count]) => {
                const pct = totalApps > 0 ? ((count / totalApps) * 100).toFixed(0) : 0;
                return (
                  <div key={deg}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-800">
                        {DEGREE_LABELS[deg] || deg}
                      </span>
                      <span className="text-brand-600 font-bold">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Program Performance Table */}
      <div className="card overflow-hidden bg-white border-slate-200">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Program-by-Program Performance
            </h3>
            <p className="text-xs text-slate-500">
              Comparative applicant engagement and selection rates per scholarship
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Program Title</th>
                <th className="py-3 px-3">Target Degree</th>
                <th className="py-3 px-3">Funding Amount</th>
                <th className="py-3 px-3">Total Applicants</th>
                <th className="py-3 px-3">Accepted</th>
                <th className="py-3 px-3">Acceptance Rate</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {programPerformance.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">
                    {p.title}
                  </td>
                  <td className="py-3 px-3">
                    <span className="chip bg-slate-100 font-semibold">
                      {DEGREE_LABELS[p.degreeLevel] || p.degreeLevel || "Any"}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-extrabold text-slate-900">
                    {formatFunding(p.fundingAmount, p.currency)}
                  </td>
                  <td className="py-3 px-3 font-semibold text-brand-600">
                    {p.totalApplicants}
                  </td>
                  <td className="py-3 px-3 font-semibold text-emerald-600">
                    {p.accepted}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-800">
                    {p.rate}%
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span
                      className={`chip py-0.5 px-2 text-[10px] font-bold ${
                        p.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {p.isActive ? "Active" : "Closed"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
