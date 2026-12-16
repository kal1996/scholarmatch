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
    <div className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-[#F9F8F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile Trigger + Institution Badge + Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E7E5E4] bg-white text-[#1C1917] transition hover:border-[#047857]/40 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-[11px] font-extrabold text-[#10B981] sm:flex">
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
                <h1 className="truncate text-sm font-extrabold tracking-tight text-[#1C1917] sm:text-base">
                  {pageTitle}
                </h1>
                {isProviderVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#047857]/25 bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#047857]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified Institution
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/30 bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#B45309]">
                    Pending Review
                  </span>
                )}
              </div>
              <p className="hidden truncate text-[11px] text-[#57534E] sm:block">
                {orgName} · Admissions & Scholarship Governance
              </p>
            </div>
          </div>
        </div>

        {/* Right: Simulate Verification State Toggle + Refresh + Create CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Interactive Dev Verification Simulator Toggle */}
          <div className="flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-3 py-1.5 shadow-2xs">
            <FlaskConical className="h-3.5 w-3.5 text-[#57534E]" aria-hidden="true" />
            <span className="hidden text-[11px] font-bold text-[#57534E] md:inline">
              Simulate Verification State:
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={simulatedVerified}
              onClick={onToggleSimulateVerified}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                simulatedVerified ? "bg-[#047857]" : "bg-[#D97706]"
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
                simulatedVerified ? "text-[#047857]" : "text-[#D97706]"
              }`}
            >
              {simulatedVerified ? "Verified" : "Unverified"}
            </span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh provider workspace"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#57534E] transition hover:border-[#047857]/40 hover:text-[#047857] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#047857]" : ""}`} />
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
                  ? "bg-[#047857] text-white shadow-sm hover:-translate-y-0.5 hover:bg-[#064E3B]"
                  : "border border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] opacity-80 hover:border-[#D97706]/50"
              }`}
            >
              {isProviderVerified ? (
                <Plus className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              )}
              <span>Create Scholarship</span>
            </button>

            {!isProviderVerified && (
              <div
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full z-40 mt-2 hidden w-60 rounded-2xl border border-[#D97706]/30 bg-white p-3 text-[11px] font-medium text-[#1C1917] shadow-lg group-hover:block group-focus-within:block"
              >
                <span className="font-extrabold text-[#D97706]">Publishing Locked:</span> Complete your Organization Profile & wait for Admin approval to unlock scholarship creation.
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
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#D97706]/35 bg-[#FEF3C7]/75 px-4 py-3 text-xs backdrop-blur-md sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-2.5 sm:items-center">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#D97706]/15 text-[#D97706]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="font-semibold text-[#78350F]">
                Your institution is currently under Admin review. Complete your Organization Profile while you wait.
              </p>
            </div>

            <button
              type="button"
              onClick={onCompleteOrgProfile}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#D97706] px-3.5 py-1.5 text-[11px] font-extrabold text-white shadow-xs transition hover:bg-[#B45309]"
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
