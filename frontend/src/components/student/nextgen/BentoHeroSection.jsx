import {
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileSearch,
  MapPin,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import SmartImage from "./SmartImage";
import RadialGauge from "./RadialGauge";
import {
  DEGREE_DISPLAY,
  computeMatchBreakdown,
  formatScholarshipFunding,
  getDeadlineBadge,
  getProviderInitials,
} from "./mockStudentData";

export default function BentoHeroSection({
  user,
  profile,
  spotlightRecommendation,
  isSaved,
  isApplied,
  onSaveToggle,
  onQuickApply,
  onInspectSpotlight,
  onOpenReadinessDrawer,
}) {
  const firstName = user?.name?.trim().split(/\s+/)[0] || "Scholar";
  const scholarship = spotlightRecommendation?.scholarship || null;
  const breakdown = scholarship
    ? computeMatchBreakdown(profile, scholarship, spotlightRecommendation)
    : null;
  const deadline = scholarship ? getDeadlineBadge(scholarship.deadline) : null;
  const providerName =
    scholarship?.organizer?.organizationName || scholarship?.provider || "Featured Foundation";

  const completion = Math.max(0, Math.min(100, Number(profile?.profileCompletion ?? 100)));
  const cvVerified = Boolean(profile?.isCvValidated);
  const transcriptVerified = Boolean(profile?.isTranscriptValidated);
  const gpaText =
    profile?.gpa !== null && profile?.gpa !== undefined
      ? Number(profile.gpa).toFixed(2)
      : "—";

  return (
    <section aria-label="AI Match Spotlight and Readiness Overview" className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-teal-600 uppercase dark:text-teal-400">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI Match Intelligence
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            Welcome back, <span className="text-indigo-600 dark:text-indigo-400">{firstName}</span>
          </h1>
        </div>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
          Matched for{" "}
          <span className="font-bold text-slate-900 dark:text-slate-100">
            {profile?.major || "Computer Science"}
          </span>{" "}
          · {DEGREE_DISPLAY[profile?.degreeLevel] || "Bachelor's"} ·{" "}
          <span className="font-bold text-teal-600 tabular-nums dark:text-teal-400">
            {gpaText} GPA
          </span>
        </p>
      </div>

      {/* Asymmetric 60 / 40 Bento Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT (60% -> 7/12 cols): AI Match Spotlight Card */}
        <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          {scholarship ? (
            <div className="flex h-full flex-col sm:flex-row">
              {/* Organization Banner Image */}
              <div className="relative h-52 w-full shrink-0 overflow-hidden sm:h-auto sm:w-[40%]">
                <SmartImage
                  src={scholarship.imageURL}
                  alt={scholarship.title}
                  label={providerName}
                  className="h-full w-full"
                />

                <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-full border border-teal-200/40 bg-slate-900/85 px-3 py-1 text-[11px] font-bold text-teal-300 shadow-sm backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-teal-400" aria-hidden="true" />
                  #1 AI Match Spotlight
                </div>

                <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/95 px-2.5 py-1.5 shadow-sm backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-[10px] font-extrabold text-white">
                      {getProviderInitials(providerName)}
                    </span>
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                      {providerName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Spotlight Content & Radial Ring */}
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
                          <MapPin className="h-3 w-3 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                          {scholarship.country || "Global"}
                        </span>
                        {deadline && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              deadline.urgent
                                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                                : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {deadline.text}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-2.5 text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-xl">
                        {scholarship.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {scholarship.description}
                      </p>
                    </div>

                    {/* Teal AI Match Ring */}
                    <RadialGauge
                      value={breakdown.score}
                      size={84}
                      strokeWidth={7}
                      trackClass="stroke-teal-100 dark:stroke-teal-950/70"
                      progressClass="stroke-teal-600 dark:stroke-teal-400"
                      sublabel="Match"
                    />
                  </div>

                  {/* Why You Matched Pills */}
                  <div className="mt-4">
                    <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Why You Matched
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {breakdown.whyPills.map((reason) => (
                        <span
                          key={reason}
                          className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-300"
                        >
                          <Check className="h-3 w-3 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Spotlight Footer CTA Row */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div>
                    <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Award Value
                    </span>
                    <span className="text-base font-extrabold text-slate-900 tabular-nums dark:text-slate-50">
                      {formatScholarshipFunding(scholarship)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSaveToggle(scholarship)}
                      aria-label={isSaved(scholarship.id) ? "Remove bookmark" : "Save scholarship"}
                      aria-pressed={isSaved(scholarship.id)}
                      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl border transition ${
                        isSaved(scholarship.id)
                          ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                          : "border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isSaved(scholarship.id) ? "fill-current" : ""}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onInspectSpotlight(scholarship)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/60"
                    >
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onQuickApply(scholarship)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                        isApplied(scholarship.id)
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "bg-indigo-600 text-white shadow-sm hover:-translate-y-0.5 hover:bg-indigo-700"
                      }`}
                    >
                      {isApplied(scholarship.id) ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Applied
                        </>
                      ) : (
                        <>
                          <Zap className="h-3.5 w-3.5 text-indigo-100" aria-hidden="true" />
                          Quick Apply
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center">
              <Sparkles className="h-8 w-8 text-teal-600" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-50">
                Complete your academic profile to unlock your #1 AI Match
              </h2>
              <p className="mt-1 max-w-sm text-xs text-slate-600 dark:text-slate-400">
                Add your GPA, major, and target countries to compute personalized match rings.
              </p>
            </div>
          )}
        </article>

        {/* RIGHT (40% -> 5/12 cols): Interactive Profile & Document Readiness Ring */}
        <aside className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-teal-600 uppercase dark:text-teal-400">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Application Readiness
                </span>
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  Profile & OCR Vault
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Click any badge below to inspect validated credentials
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenReadinessDrawer("overview")}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/60"
              >
                Preview
              </button>
            </div>

            {/* Central Teal Readiness Gauge */}
            <div className="mt-5 flex items-center gap-5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <RadialGauge
                value={completion}
                size={96}
                strokeWidth={8}
                trackClass="stroke-slate-200 dark:stroke-slate-800"
                progressClass={
                  completion >= 100
                    ? "stroke-teal-600 dark:stroke-teal-400"
                    : "stroke-amber-500 dark:stroke-amber-400"
                }
                sublabel="Ready"
              />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      completion >= 100
                        ? "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800/70 dark:bg-teal-950/60 dark:text-teal-300"
                        : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300"
                    }`}
                  >
                    {completion >= 100 ? "1-Click Apply Unlocked" : "Action Needed"}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {completion >= 100
                    ? "Your academic profile, CV, and OCR-verified transcript pass instant eligibility checks."
                    : "Verify remaining academic details or documents to unlock instant 1-click applications."}
                </p>
              </div>
            </div>

            {/* Interactive Status Pills */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <button
                type="button"
                onClick={() => onOpenReadinessDrawer("cv")}
                className={`group flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-3 text-left transition-all duration-200 ${
                  cvVerified
                    ? "border-teal-200 bg-teal-50/70 hover:border-teal-300 hover:bg-teal-50 dark:border-teal-800/70 dark:bg-teal-950/40 dark:hover:bg-teal-950/60"
                    : "border-amber-200 bg-amber-50 hover:border-amber-300 dark:border-amber-800/70 dark:bg-amber-950/40"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      cvVerified ? "bg-teal-600 text-white" : "bg-amber-500 text-white"
                    }`}
                  >
                    <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-extrabold text-slate-900 dark:text-slate-100">
                      {cvVerified ? "CV Validated" : "CV Pending"}
                    </span>
                    <span className="block truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {profile?.cvFileName || "Tap to inspect"}
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => onOpenReadinessDrawer("transcript")}
                className={`group flex cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-3 text-left transition-all duration-200 ${
                  transcriptVerified
                    ? "border-teal-200 bg-teal-50/70 hover:border-teal-300 hover:bg-teal-50 dark:border-teal-800/70 dark:bg-teal-950/40 dark:hover:bg-teal-950/60"
                    : "border-amber-200 bg-amber-50 hover:border-amber-300 dark:border-amber-800/70 dark:bg-amber-950/40"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      transcriptVerified ? "bg-teal-600 text-white" : "bg-amber-500 text-white"
                    }`}
                  >
                    <FileSearch className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-extrabold text-slate-900 dark:text-slate-100">
                      {transcriptVerified ? "Transcript OCR Verified" : "Transcript OCR Needed"}
                    </span>
                    <span className="block truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {profile?.gpaMatchedInTranscript
                        ? `GPA ${gpaText} matched`
                        : profile?.transcriptFileName || "Tap to inspect"}
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
            <span className="text-slate-600 dark:text-slate-400">
              University:{" "}
              <strong className="text-slate-900 dark:text-slate-100">
                {profile?.university || "Addis Ababa University"}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => onOpenReadinessDrawer("overview")}
              className="cursor-pointer font-bold text-indigo-600 hover:text-indigo-700 hover:underline dark:text-indigo-400"
            >
              Inspect Vault →
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
