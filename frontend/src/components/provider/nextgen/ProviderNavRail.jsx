import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import { getProviderInitials } from "../../student/nextgen/mockStudentData";

const RAIL_ITEMS = [
  { id: "overview", label: "Executive Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applicant Desk", icon: Users, badgeKey: "pendingReviews" },
  { id: "scholarships", label: "My Scholarships", icon: GraduationCap, badgeKey: "scholarships" },
  { id: "profile", label: "Organization & Trust", icon: Building2 },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Portal Settings", icon: Settings },
];

function RailContent({
  activeTab,
  onSelectTab,
  profile,
  user,
  isProviderVerified,
  onOpenCreateScholarship,
  counts,
  onCloseMobile,
  onLogoutClick,
}) {
  const orgName = profile?.organizationName || profile?.orgName || "University of Gondar";

  return (
    <div className="flex h-full flex-col justify-between bg-[#18181B] p-4 text-white">
      <div className="space-y-6">
        {/* Brand & Close Mobile */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-xs font-extrabold text-[#022C22] shadow-sm">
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
              <p className="truncate text-sm font-extrabold tracking-tight text-white">
                ScholarMatch
              </p>
              <p className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                Admissions Console
              </p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation rail"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Institution Identity Card */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
          <p className="truncate text-xs font-extrabold text-white">{orgName}</p>
          <p className="mt-0.5 truncate text-[11px] text-zinc-400">
            {profile?.contactEmail || profile?.officialEmail || user?.email || "admissions@uog.edu.et"}
          </p>
          <div className="mt-2.5">
            {isProviderVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#34D399] ring-1 ring-[#10B981]/30">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Verified Institution
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FBBF24] ring-1 ring-[#D97706]/35">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Under Admin Review
              </span>
            )}
          </div>
        </div>

        {/* Primary Action: Post New Scholarship */}
        <div className="relative group">
          <button
            type="button"
            onClick={onOpenCreateScholarship}
            title={
              isProviderVerified
                ? "Create and publish a new scholarship"
                : "Locked until Admin verifies your institution"
            }
            aria-disabled={!isProviderVerified}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold transition ${
              isProviderVerified
                ? "bg-[#10B981] text-[#022C22] shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)] hover:bg-[#34D399]"
                : "border border-white/10 bg-white/[0.06] text-zinc-400 hover:border-[#D97706]/40 hover:text-zinc-200"
            }`}
          >
            {isProviderVerified ? (
              <Plus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
            )}
            <span>Create Scholarship</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Admissions navigation" className="space-y-1">
          {RAIL_ITEMS.map((item) => {
            const IconComp = item.icon;
            const active = activeTab === item.id;
            const badgeCount = item.badgeKey ? counts?.[item.badgeKey] : undefined;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile?.();
                }}
                aria-current={active ? "page" : undefined}
                className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                  active
                    ? "bg-[#10B981] text-[#022C22] shadow-sm"
                    : "text-zinc-300 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <IconComp
                    className={`h-4 w-4 shrink-0 ${active ? "text-[#022C22]" : "text-zinc-400"}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {badgeCount !== undefined && badgeCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                      active
                        ? "bg-[#022C22]/15 text-[#022C22]"
                        : "bg-white/10 text-zinc-200"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2 rounded-2xl bg-white/[0.04] px-3 py-2 text-[11px] text-zinc-400">
          <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
          <span className="truncate">Express + Prisma Sync</span>
        </div>

        <button
          type="button"
          onClick={onLogoutClick}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-xs font-bold text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function ProviderNavRail({
  activeTab,
  onSelectTab,
  profile,
  user,
  isProviderVerified,
  onOpenCreateScholarship,
  counts,
  mobileOpen,
  onCloseMobile,
  onLogoutClick,
}) {
  return (
    <>
      {/* Desktop Sticky Obsidian Slate Rail */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-dvh overflow-y-auto border-r border-zinc-800 bg-[#18181B]">
          <RailContent
            activeTab={activeTab}
            onSelectTab={onSelectTab}
            profile={profile}
            user={user}
            isProviderVerified={isProviderVerified}
            onOpenCreateScholarship={onOpenCreateScholarship}
            counts={counts}
            onLogoutClick={onLogoutClick}
          />
        </div>
      </aside>

      {/* Mobile Slide-Out Rail */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#18181B]/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85dvw] shadow-2xl">
            <RailContent
              activeTab={activeTab}
              onSelectTab={onSelectTab}
              profile={profile}
              user={user}
              isProviderVerified={isProviderVerified}
              onOpenCreateScholarship={onOpenCreateScholarship}
              counts={counts}
              onCloseMobile={onCloseMobile}
              onLogoutClick={onLogoutClick}
            />
          </div>
        </div>
      )}
    </>
  );
}
