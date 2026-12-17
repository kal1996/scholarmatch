import { useMemo } from "react";
import {
  ArrowUpRight,
  Clock,
  Edit3,
  GraduationCap,
  MapPin,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import SmartImage from "../../student/nextgen/SmartImage";
import { DEGREE_DISPLAY, getDeadlineBadge, getProviderInitials } from "../../student/nextgen/mockStudentData";
import { formatFunding } from "../providerConstants";

function Sparkline({ points = [12, 18, 15, 24, 29, 36], stroke = "#0D9488" }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const width = 82;
  const height = 28;
  const coords = points
    .map((val, idx) => {
      const x = (idx / Math.max(points.length - 1, 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export default function ExecutiveOverviewView({
  scholarships = [],
  applications = [],
  isProviderVerified,
  onToggleStatus,
  onOpenWizard,
  onEditScholarship,
  onReviewScholarshipApps,
}) {
  const kpis = useMemo(() => {
    const activeScholarships = scholarships.filter((s) => s.isActive).length;
    const totalApplicants = applications.length;
    const highMatchCandidates = applications.filter(
      (a) => (a.matchScore ?? 0) >= 85
    ).length;
    const pendingReviews = applications.filter((a) =>
      ["PENDING", "SUBMITTED", "UNDER_REVIEW"].includes(a.status)
    ).length;

    return [
      {
        id: "active",
        label: "Active Scholarships",
        value: activeScholarships,
        trend: `${scholarships.length} total posted`,
        points: [1, 2, 2, 3, Math.max(2, activeScholarships), Math.max(3, activeScholarships)],
        stroke: "#0D9488",
        accentBg: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
      },
      {
        id: "applicants",
        label: "Total Applicants",
        value: totalApplicants,
        trend: "+18% this cycle",
        points: [4, 7, 11, 15, 19, Math.max(6, totalApplicants)],
        stroke: "#0D9488",
        accentBg: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
      },
      {
        id: "highMatch",
        label: "High-Match Candidates (85%+)",
        value: highMatchCandidates,
        trend: totalApplicants ? `${Math.round((highMatchCandidates / totalApplicants) * 100)}% of pool` : "AI scored",
        points: [2, 3, 5, 6, 8, Math.max(4, highMatchCandidates)],
        stroke: "#0D9488",
        accentBg: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
      },
      {
        id: "pending",
        label: "Pending Reviews",
        value: pendingReviews,
        trend: pendingReviews > 0 ? "Needs decision" : "All caught up",
        points: [8, 6, 7, 5, 4, Math.max(2, pendingReviews)],
        stroke: pendingReviews > 0 ? "#F59E0B" : "#0D9488",
        accentBg: pendingReviews > 0 ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300" : "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
      },
    ];
  }, [scholarships, applications]);

  // Group applicants by scholarship for avatar stacks
  const applicantsByScholarship = useMemo(() => {
    const map = new Map();
    applications.forEach((app) => {
      const id = app.scholarshipId || app.scholarship?.id;
      if (!id) return;
      const list = map.get(id) || [];
      list.push(app);
      map.set(id, list);
    });
    return map;
  }, [applications]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 4 Sleek KPI Cards with Sparklines */}
      <section aria-label="Key Admissions Metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((card) => (
          <div
            key={card.id}
            className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 via-cyan-400 to-blue-500" aria-hidden="true" />
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{card.label}</span>
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${card.accentBg}`}>
                <TrendingUp className="h-3 w-3" aria-hidden="true" />
                {card.trend}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
                {card.value}
              </span>
              <Sparkline points={card.points} stroke={card.stroke} />
            </div>
          </div>
        ))}
      </section>

      {/* Active Scholarships Grid */}
      <section aria-label="Active Scholarships Portfolio" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-teal-600 uppercase dark:text-teal-400">
              <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              Live Program Showcase
            </p>
            <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              Managed Scholarship Programs
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenWizard}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
              isProviderVerified
                ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
                : "border border-slate-200 bg-white text-slate-600 opacity-80 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Post New Scholarship
          </button>
        </div>

        {scholarships.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
            <GraduationCap className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
            <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-slate-50">
              No scholarships published yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-300">
              Launch the 2-step publishing wizard to configure visual branding and AI matching thresholds.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {scholarships.map((s) => {
              const apps = applicantsByScholarship.get(s.id) || [];
              const dBadge = getDeadlineBadge(s.deadline);
              const highMatchCount = apps.filter((a) => (a.matchScore ?? 0) >= 85).length;

              return (
                <article
                  key={s.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    {/* Banner Image */}
                    <div className="relative h-44 w-full overflow-hidden">
                      <SmartImage
                        src={s.imageURL}
                        alt={s.title}
                        label={s.provider || "Scholarship"}
                        className="h-full w-full"
                      />

                      <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100">
                          <MapPin className="h-3 w-3 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                          {s.country || "Global"}
                        </span>

                        {/* Active / Paused Switch */}
                        <div className="flex items-center gap-2 rounded-full bg-white/95 px-2.5 py-1 shadow-xs backdrop-blur-md">
                          <span
                            className={`text-[10px] font-extrabold ${
                              s.isActive ? "text-teal-700 dark:text-teal-300" : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {s.isActive ? "Active" : "Paused"}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={Boolean(s.isActive)}
                            aria-label={`Toggle ${s.title} active status`}
                            onClick={() => onToggleStatus(s)}
                            className={`relative inline-flex h-4.5 w-8 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                              s.isActive ? "bg-teal-600" : "bg-slate-300 dark:bg-slate-700"
                            }`}
                          >
                            <span
                              className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                                s.isActive ? "translate-x-4" : "translate-x-0.5"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
                            dBadge.urgent
                              ? "bg-amber-50/95 text-amber-700 dark:bg-amber-950/90 dark:text-amber-300"
                              : "bg-white/95 text-slate-900 dark:bg-slate-900/95 dark:text-slate-100"
                          }`}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {dBadge.text}
                        </span>

                        {s.minimumGPA && (
                          <span className="rounded-full border border-slate-700 bg-slate-900/85 px-2.5 py-1 text-[10px] font-bold text-teal-300 backdrop-blur-md tabular-nums">
                            Min {Number(s.minimumGPA).toFixed(2)} GPA
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        <span>{DEGREE_DISPLAY[s.degreeLevel] || s.degreeLevel || "All Degrees"}</span>
                        <span className="font-extrabold text-teal-700 tabular-nums dark:text-teal-300">
                          {formatFunding(s.fundingAmount, s.currency)}
                        </span>
                      </div>

                      <h3 className="mt-1.5 line-clamp-2 text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                        {s.title}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {s.description}
                      </p>

                      {/* Applicant Count Avatar Stack */}
                      <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/50">
                        <div className="flex items-center gap-2.5">
                          {apps.length > 0 ? (
                            <div className="flex -space-x-2">
                              {apps.slice(0, 3).map((app) => (
                                <span
                                  key={app.id}
                                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-teal-600 text-[10px] font-extrabold text-white dark:border-slate-900"
                                  title={app.user?.name}
                                >
                                  {getProviderInitials(app.user?.name || "A")}
                                </span>
                              ))}
                              {apps.length > 3 && (
                                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-[10px] font-extrabold text-teal-300 dark:border-slate-900">
                                  +{apps.length - 3}
                                </span>
                              )}
                            </div>
                          ) : (
                            <Users className="h-4 w-4 text-slate-500" aria-hidden="true" />
                          )}
                          <div className="text-xs">
                            <span className="font-extrabold text-slate-900 tabular-nums dark:text-slate-100">
                              {apps.length} {apps.length === 1 ? "Applicant" : "Applicants"}
                            </span>
                            {highMatchCount > 0 && (
                              <span className="block text-[10px] font-bold text-teal-700 dark:text-teal-300">
                                {highMatchCount} matched 85%+
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/30">
                    <button
                      type="button"
                      onClick={() => onEditScholarship(s)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onReviewScholarshipApps(s.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-sky-200/60 transition hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
                    >
                      Review Pool
                      <ArrowUpRight className="h-3.5 w-3.5 text-indigo-100" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
