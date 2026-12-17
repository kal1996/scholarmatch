import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Bookmark,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  History,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Send,
  Settings,
  Sparkles,
  User,
  X,
} from "lucide-react";
import ThemeToggleButton from "../../shared/ThemeToggleButton";

const PILL_ITEMS = [
  { id: "overview", label: "Discover Matches", icon: Sparkles, matchTabs: ["overview", "recommendations", "find-scholarships"] },
  { id: "saved", label: "Saved Vault", icon: Bookmark, matchTabs: ["saved"] },
  { id: "applications", label: "My Applications", icon: Send, matchTabs: ["applications", "history"] },
  { id: "documents", label: "Profile & Docs", icon: FileCheck2, matchTabs: ["documents", "academic", "profile"] },
];

export default function FloatingTopNav({
  user,
  profile,
  activeTab,
  searchValue,
  onClearSearch,
  onOpenCommandPalette,
  onSelectTab,
  onRefresh,
  refreshing,
  onLogoutClick,
  counts = {},
}) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const accountMenuRef = useRef(null);

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Scholar";
  const initials = (user?.name || "S")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  useEffect(() => {
    function handleOutside(event) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setMobileNavOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const badgeById = {
    overview: counts.recommendations,
    saved: counts.saved,
    applications: counts.applications,
    documents: profile?.profileCompletion !== undefined ? `${profile.profileCompletion}%` : undefined,
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto max-w-7xl px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2.5">
          {/* Brand Emblem */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-expanded={mobileNavOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-900 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-100 lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => onSelectTab("overview")}
              className="group flex cursor-pointer items-center gap-2.5 rounded-full py-0.5 pr-2 text-left transition"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60 transition-transform duration-300 group-hover:scale-105">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="hidden sm:block">
                <span className="block text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
                  ScholarMatch
                </span>
                <span className="block text-[10px] font-bold tracking-wider text-teal-600 uppercase dark:text-teal-400">
                  Student Portal
                </span>
              </span>
            </button>
          </div>

          {/* Horizontal Pill Navigation (Desktop) */}
          <nav
            aria-label="Student workspace navigation"
            className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950/70 lg:flex"
          >
            {PILL_ITEMS.map((item) => {
              const IconComp = item.icon;
              const isActive = item.matchTabs.includes(activeTab);
              const badge = badgeById[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                      : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  <IconComp
                    className={`h-3.5 w-3.5 ${isActive ? "text-white" : "text-slate-500 dark:text-slate-400"}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                  {badge !== undefined && badge !== 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Cmd+K Search + Theme Toggle + Actions + Profile Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Expandable Command-Style Search Trigger */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open command search (Cmd+K)"
                className="group flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 transition-all duration-200 hover:border-indigo-300 hover:bg-white hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:bg-slate-800 sm:min-w-[200px] sm:justify-between"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search
                    className="h-3.5 w-3.5 shrink-0 text-indigo-600 transition-transform group-hover:scale-110 dark:text-indigo-400"
                    aria-hidden="true"
                  />
                  <span className="hidden truncate sm:inline">
                    {searchValue ? (
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        “{searchValue}”
                      </span>
                    ) : (
                      "Country, major, funding..."
                    )}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 sm:hidden">
                    Search
                  </span>
                </span>
                <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 shadow-2xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 sm:inline-block">
                  ⌘K
                </kbd>
              </button>

              {searchValue && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear active search filter"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Light / Dark Mode Toggle */}
            <ThemeToggleButton />

            {/* Refresh */}
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Sync recommendations & profile"
              aria-label="Refresh dashboard data"
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/60 sm:inline-flex"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-indigo-600 dark:text-indigo-400" : ""}`}
              />
            </button>

            {/* Notifications */}
            <button
              type="button"
              onClick={() => onSelectTab("notifications")}
              title="Notifications"
              aria-label="Open notifications"
              className={`relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition ${
                activeTab === "notifications"
                  ? "border-sky-400 bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              {Number(counts.notifications) > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>

            {/* Account Dropdown */}
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2.5 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/60"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-xs font-extrabold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                  {initials}
                </span>
                <span className="hidden max-w-24 truncate text-xs font-bold text-slate-900 dark:text-slate-100 md:inline">
                  {firstName}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                    accountMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="animate-pop absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-50">
                      {user?.name || "Abebe Bikila"}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {user?.email || "student@scholarmatch.com"}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {profile?.major || "Computer Science"}
                      </span>
                      {profile?.gpa && (
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700 tabular-nums dark:bg-teal-950 dark:text-teal-300">
                          {Number(profile.gpa).toFixed(2)} GPA
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSelectTab("profile");
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                    >
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      Personal Profile
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSelectTab("documents");
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      Academic & OCR Docs
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSelectTab("history");
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                    >
                      <History className="h-3.5 w-3.5 text-slate-400" />
                      Application History
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onSelectTab("settings");
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                    >
                      <Settings className="h-3.5 w-3.5 text-slate-400" />
                      Account Settings
                    </button>
                  </div>

                  <div className="mt-1 border-t border-slate-100 pt-1 dark:border-slate-800">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onLogoutClick();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-700 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Pill Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile workspace navigation"
            className="mt-3 grid grid-cols-2 gap-1.5 border-t border-slate-200 pt-3 dark:border-slate-800 lg:hidden"
          >
            {PILL_ITEMS.map((item) => {
              const IconComp = item.icon;
              const isActive = item.matchTabs.includes(activeTab);
              const badge = badgeById[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    onSelectTab(item.id);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-xs font-bold transition ${
                    isActive
                      ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                      : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <IconComp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white text-indigo-600 dark:bg-slate-900 dark:text-indigo-300"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
