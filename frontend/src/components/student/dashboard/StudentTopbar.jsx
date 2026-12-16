import { useState } from "react";
import { PROFILE_FIELDS, isFilled } from "./constants";

export default function StudentTopbar({
  user,
  profile,
  activeLabel,
  searchValue,
  onSearchChange,
  onSearch,
  onOpenMenu,
  onRefresh,
  refreshing,
  notificationCount,
  onNavigateTab,
}) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const firstName = user?.name?.trim().split(/\s+/)[0] || "Student";
  const initials = (user?.name || "Student")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const completion = Math.round(
    (PROFILE_FIELDS.filter((field) => isFilled(profile?.[field.key])).length /
      PROFILE_FIELDS.length) *
      100
  );

  function submitSearch(event) {
    event.preventDefault();
    onSearch();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="container-page flex min-h-16 items-center gap-3 py-2.5">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
          aria-label="Open student menu"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="min-w-0 flex-1 lg:hidden">
          <p className="truncate text-sm font-bold text-slate-900">{activeLabel}</p>
          <p className="truncate text-[11px] text-slate-500">Welcome back, {firstName}</p>
        </div>

        <form onSubmit={submitSearch} role="search" className="hidden max-w-xl flex-1 md:block">
          <label className="relative block">
            <span className="sr-only">Search scholarships by country, degree, or keyword</span>
            <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-4-4" />
            </svg>
            <input
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
              placeholder="Search country, degree, or keyword"
            />
          </label>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={onRefresh}
            className="hidden rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-brand-700 sm:inline-flex"
            aria-label="Refresh dashboard data"
            title="Refresh dashboard data"
          >
            <svg className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5m-5 4a8.1 8.1 0 0 0 15.5 2m.5 5v-5h-5" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("notifications")}
            className="relative rounded-xl p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-700"
            aria-label={`Notifications${notificationCount ? `, ${notificationCount} unread` : ""}`}
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4" />
            </svg>
            {notificationCount > 0 && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              className="flex items-center gap-2 rounded-2xl p-1.5 pr-2 transition hover:bg-brand-50"
            >
              {profile?.profilePicture ? (
                <img src={profile.profilePicture} alt="" className="h-9 w-9 rounded-xl object-cover" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-900 text-xs font-bold text-white">{initials}</span>
              )}
              <span className="hidden text-left lg:block">
                <span className="block max-w-32 truncate text-xs font-bold text-slate-800">{user?.name || "Student"}</span>
                <span className="block text-[10px] text-slate-500">{completion}% profile complete</span>
              </span>
              <svg className={`hidden h-4 w-4 text-slate-400 transition lg:block ${profileMenuOpen ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z" clipRule="evenodd" />
              </svg>
            </button>

            {profileMenuOpen && (
              <div role="menu" className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-lift">
                <div className="border-b border-slate-100 pb-3">
                  <p className="truncate text-sm font-bold text-slate-900">{user?.name || "Student"}</p>
                  <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">Profile completion</span>
                    <span className="font-bold text-brand-700">{completion}%</span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label="Profile completion"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={completion}
                  >
                    <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${completion}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onNavigateTab("profile");
                  }}
                  className="mt-2 w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
                >
                  View profile
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container-page pb-3 md:hidden">
        <form onSubmit={submitSearch} role="search">
          <label className="relative block">
            <span className="sr-only">Search scholarships by country, degree, or keyword</span>
            <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-4-4" />
            </svg>
            <input
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100"
              placeholder="Search country, degree, or keyword"
            />
          </label>
        </form>
      </div>
    </header>
  );
}
