import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bookmark,
  CheckCircle2,
  Clock,
  GraduationCap,
  LayoutGrid,
  MapPin,
  SearchX,
  ShieldCheck,
  Table2,
  Zap,
} from "lucide-react";
import SmartImage from "./SmartImage";
import MatchBreakdownPopover from "./MatchBreakdownPopover";
import {
  DEGREE_DISPLAY,
  computeMatchBreakdown,
  formatScholarshipFunding,
  getDaysRemaining,
  getDeadlineBadge,
  getProviderInitials,
  isFullFunding,
} from "./mockStudentData";

const QUICK_FILTERS = [
  { id: "ALL", label: "All Matches" },
  { id: "FULL_FUNDING", label: "Full Funding Only" },
  { id: "CLOSING_SOON", label: "Closing Soon" },
  { id: "HIGH_MATCH", label: "90%+ Match" },
];

export default function DiscoveryFeed({
  scholarships = [],
  recommendations = [],
  profile,
  searchQuery = "",
  onClearSearch,
  isSaved,
  isApplied,
  onSaveToggle,
  onOpenDrawer,
}) {
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("match");

  const recommendationById = useMemo(
    () => new Map(recommendations.map((rec) => [rec.scholarship?.id, rec])),
    [recommendations]
  );

  const enriched = useMemo(() => {
    return scholarships
      .filter((s) => s.isActive !== false)
      .map((scholarship) => {
        const rec = recommendationById.get(scholarship.id) || null;
        const breakdown = computeMatchBreakdown(profile, scholarship, rec);
        const days = getDaysRemaining(scholarship.deadline);
        const fullFund = isFullFunding(scholarship);
        return { scholarship, breakdown, days, fullFund };
      });
  }, [scholarships, recommendationById, profile]);

  const chipCounts = useMemo(() => {
    return {
      ALL: enriched.length,
      FULL_FUNDING: enriched.filter((item) => item.fullFund).length,
      CLOSING_SOON: enriched.filter((item) => item.days !== null && item.days >= 0 && item.days <= 14).length,
      HIGH_MATCH: enriched.filter((item) => item.breakdown.score >= 90).length,
    };
  }, [enriched]);

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return enriched
      .filter(({ scholarship, breakdown, days, fullFund }) => {
        if (activeFilter === "FULL_FUNDING" && !fullFund) return false;
        if (activeFilter === "CLOSING_SOON" && (days === null || days < 0 || days > 14)) return false;
        if (activeFilter === "HIGH_MATCH" && breakdown.score < 90) return false;

        if (q) {
          if (q === "full funding" || q === "full") return fullFund;
          const matchesQuery = [
            scholarship.title,
            scholarship.provider,
            scholarship.organizer?.organizationName,
            scholarship.country,
            scholarship.fieldOfStudy,
            scholarship.degreeLevel,
            scholarship.description,
          ]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(q));
          if (!matchesQuery) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "deadline") return (a.days ?? 9999) - (b.days ?? 9999);
        if (sortBy === "funding") {
          return (Number(b.scholarship.fundingAmount) || 0) - (Number(a.scholarship.fundingAmount) || 0);
        }
        return b.breakdown.score - a.breakdown.score;
      });
  }, [enriched, activeFilter, searchQuery, sortBy]);

  return (
    <section aria-label="Interactive Scholarship Discovery Feed" className="space-y-5">
      {/* Toolbar: Filter Pills + View Switcher */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_FILTERS.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActiveFilter(chip.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-indigo-500/60"
                }`}
              >
                <span>{chip.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {chipCounts[chip.id]}
                </span>
              </button>
            );
          })}

          {searchQuery.trim() && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
            >
              <span>Filter: “{searchQuery}”</span>
              <span aria-hidden="true">×</span>
            </button>
          )}
        </div>

        {/* Right Controls: Sort + Segmented View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <label htmlFor="feed-sort" className="sr-only">
              Sort scholarships
            </label>
            <select
              id="feed-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="cursor-pointer bg-transparent font-bold text-slate-900 focus:outline-none dark:text-slate-100"
            >
              <option value="match">Sort: Best AI Match</option>
              <option value="deadline">Sort: Earliest Deadline</option>
              <option value="funding">Sort: Highest Funding</option>
            </select>
          </div>

          <div
            role="group"
            aria-label="Feed layout view"
            className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950/60"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                viewMode === "grid"
                  ? "bg-white text-indigo-600 shadow-2xs dark:bg-slate-800 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Bento Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                viewMode === "table"
                  ? "bg-white text-indigo-600 shadow-2xs dark:bg-slate-800 dark:text-indigo-400"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Compare Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {visibleItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-slate-50">
            No scholarships match these filters
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
            Reset your quick filters or command search to explore all eligible matches.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter("ALL");
              onClearSearch();
            }}
            className="mt-4 cursor-pointer rounded-full bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-5 py-2 text-xs font-bold text-white shadow-md shadow-sky-200/60 transition hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* ================= BENTO CARD GRID VIEW ================= */
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map(({ scholarship, breakdown, fullFund }) => {
            const deadline = getDeadlineBadge(scholarship.deadline);
            const providerName =
              scholarship.organizer?.organizationName || scholarship.provider || "Foundation";
            const saved = isSaved(scholarship.id);
            const applied = isApplied(scholarship.id);

            return (
              <article
                key={scholarship.id}
                onClick={() => onOpenDrawer(scholarship)}
                className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden">
                    <SmartImage
                      src={scholarship.imageURL}
                      alt={scholarship.title}
                      label={providerName}
                      className="h-full w-full"
                    />

                    {/* Top Overlay: Country Tag & Bookmark */}
                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-xs backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100">
                        <MapPin className="h-3 w-3 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                        {scholarship.country || "Global"}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSaveToggle(scholarship);
                        }}
                        aria-label={saved ? "Remove from Saved Vault" : "Save to Vault"}
                        aria-pressed={saved}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-xs backdrop-blur-md transition-all duration-200 ${
                          saved
                            ? "scale-105 border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/80 dark:text-amber-300"
                            : "border-white/40 bg-white/90 text-slate-500 hover:scale-105 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300"
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                      </button>
                    </div>

                    {/* Bottom Overlay: Provider Logo Badge */}
                    <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/95 px-2.5 py-1.5 shadow-xs backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-[10px] font-extrabold text-white shadow-sm">
                          {getProviderInitials(providerName)}
                        </span>
                        <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                          {providerName}
                        </span>
                        {scholarship.organizer?.verificationStatus === "VERIFIED" && (
                          <ShieldCheck
                            className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400"
                            aria-label="Verified provider"
                          />
                        )}
                      </div>

                      {fullFund && (
                        <span className="shrink-0 rounded-full bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-sm backdrop-blur-md">
                          Full Funding
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <MatchBreakdownPopover breakdown={breakdown} />

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                          deadline.closed
                            ? "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-400"
                            : deadline.urgent
                              ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {deadline.text}
                      </span>
                    </div>

                    <h3 className="mt-3 line-clamp-2 text-base font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-slate-50 dark:group-hover:text-indigo-400">
                      {scholarship.title}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {scholarship.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {scholarship.degreeLevel && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          <GraduationCap className="h-3 w-3 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                          {DEGREE_DISPLAY[scholarship.degreeLevel] || scholarship.degreeLevel}
                        </span>
                      )}
                      {scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined && (
                        <span className="rounded-xl border border-teal-200/80 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700 tabular-nums dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-300">
                          Min GPA {Number(scholarship.minimumGPA).toFixed(2)}
                        </span>
                      )}
                      {scholarship.fieldOfStudy && (
                        <span className="max-w-[180px] truncate rounded-xl bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {scholarship.fieldOfStudy}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-950/40">
                  <div>
                    <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Award
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 tabular-nums dark:text-slate-50">
                      {formatScholarshipFunding(scholarship)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDrawer(scholarship);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
                      applied
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
                    }`}
                  >
                    {applied ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Applied
                      </>
                    ) : (
                      <>
                        <Zap className="h-3.5 w-3.5 text-indigo-100" aria-hidden="true" />
                        Review & Apply
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* ================= COMPACT COMPARISON TABLE VIEW ================= */
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div
            tabIndex={0}
            role="region"
            aria-label="Scholarship comparison table"
            className="scholar-table-wrapper"
          >
            <table
              className="scholar-table text-left text-xs"
              style={{
                "--label-2": '"Match"',
                "--label-3": '"Country"',
                "--label-4": '"Award"',
                "--label-5": '"Deadline"',
                "--label-6": '"Action"',
              }}
            >
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <th scope="col" className="px-5 py-3.5">
                    Scholarship & Provider
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    AI Match
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Country / Degree
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Award
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Deadline
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleItems.map(({ scholarship, breakdown, fullFund }) => {
                  const deadline = getDeadlineBadge(scholarship.deadline);
                  const providerName =
                    scholarship.organizer?.organizationName || scholarship.provider || "Foundation";
                  const saved = isSaved(scholarship.id);
                  const applied = isApplied(scholarship.id);

                  return (
                    <tr
                      key={scholarship.id}
                      onClick={() => onOpenDrawer(scholarship)}
                      className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      <th scope="row" className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-xs font-extrabold text-white shadow-sm shadow-sky-200/60">
                            {getProviderInitials(providerName)}
                          </span>
                          <div className="min-w-0 max-w-[260px]">
                            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-slate-50">
                              {scholarship.title}
                            </p>
                            <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {providerName}
                            </p>
                          </div>
                        </div>
                      </th>

                      <td className="px-4 py-3.5">
                        <MatchBreakdownPopover breakdown={breakdown} compact />
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {scholarship.country || "Global"}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {DEGREE_DISPLAY[scholarship.degreeLevel] || "Any Degree"} · Min{" "}
                          {scholarship.minimumGPA ? Number(scholarship.minimumGPA).toFixed(1) : "—"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-extrabold text-slate-900 tabular-nums dark:text-slate-50">
                          {formatScholarshipFunding(scholarship)}
                        </span>
                        {fullFund && (
                          <span className="block text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                            Full Funding
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                            deadline.urgent
                              ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                              : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {deadline.text}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div
                          className="inline-flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSaveToggle(scholarship)}
                            aria-label={saved ? "Remove bookmark" : "Save scholarship"}
                            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border transition ${
                              saved
                                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                                : "border-slate-200 bg-white text-slate-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenDrawer(scholarship)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                              applied
                                ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
                            }`}
                          >
                            {applied ? "Applied ✓" : "Quick Apply"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
