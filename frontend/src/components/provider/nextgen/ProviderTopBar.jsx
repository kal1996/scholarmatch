import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Lock,
  Menu,
  Plus,
  RefreshCw,
} from "lucide-react";
import { getProviderInitials } from "../../student/nextgen/mockStudentData";
import ThemeToggleButton from "../../shared/ThemeToggleButton";

const TAB_TITLES = {
  overview: "Executive Overview",
  applications: "Applicant Evaluation Desk",
  scholarships: "Scholarship Portfolio",
  profile: "Organization & Trust Settings",
  analytics: "Admissions Analytics",
  settings: "Portal Settings",
};

export default function ProviderTopBar({
  activeTab,
  profile,
  isProviderVerified,
  simulatedVerified,
  onToggleSimulateVerified,
  onOpenMobileMenu,
  onOpenCreateScholarship,
  onCompleteOrgProfile,
  onRefresh,
  refreshing,
}) {
  const orgName = profile?.organizationName || profile?.orgName || "University of Gondar";
  const pageTitle = TAB_TITLES[activeTab] || "Provider Workspace";

  return (
    <div className="sticky top-0 z-30 border-b border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Institution Badge + Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-[11px] font-extrabold text-white sm:flex">
              {profile?.logoDataUrl ? (
                <img
                  src={profile.logoDataUrl}
                  alt={orgName}
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                getProviderInitials(orgName)
              )}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-50 sm:text-base">
                  {pageTitle}
                </h1>
                {isProviderVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-[11px] font-extrabold text-cyan-700 dark:border-cyan-800/70 dark:bg-cyan-950/50 dark:text-cyan-300">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified Institution
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300">
                    Pending Review
                  </span>
                )}
              </div>
              <p className="hidden truncate text-[11px] text-slate-600 dark:text-slate-400 sm:block">
                {orgName} · Admissions & Scholarship Governance
              </p>
            </div>
          </div>
        </div>

        {/* Right: Simulate Verification State Toggle + Refresh + Create CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Interactive Dev Verification Simulator Toggle */}
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <FlaskConical className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span className="hidden text-[11px] font-bold text-slate-600 dark:text-slate-400 md:inline">
              Simulate Verification State:
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={simulatedVerified}
              onClick={onToggleSimulateVerified}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                simulatedVerified ? "bg-teal-600" : "bg-amber-500"
              }`}
              title="Toggle between Verified and Unverified institution states"
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                  simulatedVerified ? "translate-x-4.5" : "translate-x-1"
                }`}
              />
            </button>
            <span
              className={`text-[11px] font-extrabold ${
                simulatedVerified ? "text-teal-700 dark:text-teal-300" : "text-amber-700 dark:text-amber-300"
              }`}
            >
              {simulatedVerified ? "Verified" : "Unverified"}
            </span>
          </div>

          <ThemeToggleButton />

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh provider workspace"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-indigo-600 dark:text-indigo-400" : ""}`} />
          </button>

          {/* Create Scholarship CTA (Locked when unverified with clear tooltip) */}
          <div className="group relative">
            <button
              type="button"
              onClick={onOpenCreateScholarship}
              aria-disabled={!isProviderVerified}
              title={
                isProviderVerified
                  ? "Launch 2-step scholarship publishing wizard"
                  : "Locked: Your institution must be verified by Admin before publishing scholarships"
              }
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                isProviderVerified
                  ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600 hover:-translate-y-0.5"
                  : "border border-slate-200 bg-slate-50 text-slate-600 opacity-80 hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {isProviderVerified ? (
                <Plus className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              )}
              <span>Create Scholarship</span>
            </button>

            {!isProviderVerified && (
              <div
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full z-40 mt-2 hidden w-60 rounded-2xl border border-amber-200 bg-white p-3 text-[11px] font-medium text-slate-900 shadow-lg group-hover:block group-focus-within:block dark:border-amber-800/70 dark:bg-slate-900 dark:text-slate-100"
              >
                <span className="font-extrabold text-amber-700 dark:text-amber-300">Publishing Locked:</span> Complete your Organization Profile & wait for Admin approval to unlock scholarship creation.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Amber Glass Gatekeeping Banner when isVerified === false */}
      {!isProviderVerified && (
        <div className="mx-auto max-w-[1440px] px-4 pb-3 sm:px-6 lg:px-8">
          <div
            role="status"
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs backdrop-blur-md dark:border-amber-800/70 dark:bg-amber-950/40 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-2.5 sm:items-center">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="font-semibold text-amber-800 dark:text-amber-200">
                Your institution is currently under Admin review. Complete your Organization Profile while you wait.
              </p>
            </div>

            <button
              type="button"
              onClick={onCompleteOrgProfile}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-amber-600 px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition hover:bg-amber-700"
            >
              Complete Organization Profile
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
