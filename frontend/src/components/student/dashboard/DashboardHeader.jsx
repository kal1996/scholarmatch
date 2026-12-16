import { Link } from "react-router-dom";
import Icon from "./Icon";
import { ICON, getGreeting, timeAgo } from "./constants";

export default function DashboardHeader({
  user,
  profile,
  applications,
  stats,
  applicationsCount: propAppsCount,
  recommendationsCount: propRecsCount,
  refreshing = false,
  updatedAt,
  onRefresh = () => {},
  onQuickAction,
}) {
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const applicationsCount =
    propAppsCount ?? (applications?.length || stats?.totalApplications || 0);
  const recommendationsCount =
    propRecsCount ?? (stats?.topMatchScore ? 1 : 0);
  const updateTimeString = updatedAt ? timeAgo(updatedAt) : "just now";

  return (
    <section className="reveal relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-700 to-blue-600 p-7 text-white shadow-lift sm:p-9">
      {/* Background ambient blurs */}
      <div className="animate-float pointer-events-none absolute -top-16 -right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div
        className="animate-float pointer-events-none absolute -bottom-20 left-1/4 h-64 w-64 rounded-full bg-accent-400/20 blur-3xl"
        style={{ animationDelay: "2s" }}
      />

      <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wider text-brand-100 uppercase backdrop-blur-sm">
              <Icon path={ICON.sparkles} className="h-3.5 w-3.5 text-accent-300" />
              Student Portal
            </span>

            {profile?.university && (
              <span className="hidden items-center gap-1 text-xs text-brand-200 sm:inline-flex">
                • {profile.university}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {getGreeting()}, {firstName} 👋
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-brand-100 sm:text-base">
            {applicationsCount === 0
              ? "Welcome to your scholarship hub. Explore personalized opportunities, track deadlines, and submit applications."
              : `You are tracking ${applicationsCount} scholarship application${
                  applicationsCount === 1 ? "" : "s"
                } and have ${recommendationsCount} tailored match${
                  recommendationsCount === 1 ? "" : "es"
                }.`}
          </p>

          {/* Quick CTA Links */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/scholarships"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-md"
            >
              <Icon path={ICON.search} className="h-4 w-4" />
              Browse Scholarships
            </Link>

            <Link
              to="/student/profile"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/20"
            >
              <Icon path={ICON.edit} className="h-4 w-4" />
              {profile ? "Update Academic Profile" : "Complete Profile"}
            </Link>
          </div>
        </div>

        {/* Refresh & live status pill */}
        <div className="flex flex-row items-center justify-between gap-4 border-t border-white/15 pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-60"
            title="Refresh dashboard data"
          >
            <Icon
              path={ICON.refresh}
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : `Updated ${updateTimeString}`}
          </button>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-right backdrop-blur-sm">
            <p className="text-[11px] font-medium tracking-wide text-brand-200 uppercase">
              Application Readiness
            </p>
            <p className="font-display text-lg font-bold text-white">
              {profile ? "Profile Active" : "Profile Incomplete"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
