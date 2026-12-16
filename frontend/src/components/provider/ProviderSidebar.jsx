import { useState } from "react";
import { PROVIDER_SIDEBAR_MENU } from "./providerConstants";

export default function ProviderSidebar({
  activeTab,
  onSelectTab,
  onOpenCreateScholarship,
  user,
  profile,
  isProviderVerified = false,
  counts = {},
  mobileOpen,
  onCloseMobile,
  onLogoutClick,
}) {
  const [collapsed, setCollapsed] = useState(false);

  const orgName = profile?.organizationName || user?.name || "Organization";
  const providerVerificationStatus = profile?.verificationStatus || "PENDING";
  const initials = orgName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  function renderIcon(icon) {
    switch (icon) {
      case "dashboard":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
        );
      case "cap":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14v7" />
          </svg>
        );
      case "document":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case "chart":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      case "building":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        );
      case "cog":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case "logout":
        return (
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        );
      default:
        return null;
    }
  }

  function getBadge(itemId) {
    switch (itemId) {
      case "scholarships":
        return counts.scholarships !== undefined ? (
          <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
            {counts.scholarships}
          </span>
        ) : null;
      case "applications":
        return counts.pendingReviews > 0 ? (
          <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 animate-pulse">
            {counts.pendingReviews} new
          </span>
        ) : counts.applications > 0 ? (
          <span className="ml-auto rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-800">
            {counts.applications}
          </span>
        ) : null;
      default:
        return null;
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto">
      <div>
        {/* Organization Card Header */}
        <div
          onClick={() => {
            onSelectTab("profile");
            if (onCloseMobile) onCloseMobile();
          }}
          className="p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition rounded-t-3xl"
          title="Click to view & update your organization profile"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-indigo-800 text-sm font-bold text-white shadow-soft">
              {initials}
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {orgName}
                  </h3>
                  {isProviderVerified ? (
                    <span
                      title="Verified Scholarship Provider"
                      className="inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.2 text-[10px] font-bold text-emerald-800"
                    >
                      ✓ Verified
                    </span>
                  ) : (
                    <span
                      title={providerVerificationStatus === "REJECTED" ? "Resubmit verification documents" : "Pending Admin verification"}
                      className={`inline-flex items-center rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        providerVerificationStatus === "REJECTED"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {providerVerificationStatus === "REJECTED" ? "Rejected" : "Pending"}
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
                {profile?.country && (
                  <p className="truncate text-[11px] text-brand-600 font-medium mt-0.5">
                    📍 {profile.country}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Menu Navigation */}
        <div className="p-3 space-y-1">
          <p
            className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 ${
              collapsed ? "text-center" : ""
            }`}
          >
            {collapsed ? "•••" : "Provider Workspace"}
          </p>

          {PROVIDER_SIDEBAR_MENU.map((item) => {
            const isActive = activeTab === item.id;
            const isPostAction = item.id === "post";
            const isLocked = isPostAction && !isProviderVerified;
            return (
              <button
                key={item.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (isPostAction) {
                    onOpenCreateScholarship();
                  } else {
                    onSelectTab(item.id);
                  }
                  if (onCloseMobile) onCloseMobile();
                }}
                title={
                  isLocked
                    ? "Admin verification is required before you can post scholarships."
                    : collapsed
                      ? `${item.label} - ${item.description}`
                      : item.description
                }
                className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isLocked
                    ? "cursor-not-allowed text-slate-400 opacity-70"
                    :
                  isActive
                    ? "bg-brand-600 text-white shadow-soft"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className={isActive ? "text-white" : "text-slate-400 group-hover:text-brand-600"}>
                  {renderIcon(item.icon)}
                </span>

                {!collapsed && (
                  <span className="truncate text-left">{item.label}</span>
                )}

                {!collapsed && isLocked && (
                  <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                    Locked
                  </span>
                )}
                {!collapsed && !isLocked && getBadge(item.id)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer / Snapshot & Logout */}
      <div className="p-3 border-t border-slate-100 mt-4 space-y-2">
        {!collapsed && counts.totalFunding !== undefined && (
          <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/50 p-3 border border-slate-200/80 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Funding Committed
            </span>
            <span className="text-base font-extrabold text-slate-900 block mt-0.5">
              ${Number(counts.totalFunding || 0).toLocaleString()}
            </span>
            <span className="text-[11px] text-brand-600 font-semibold block mt-0.5">
              {counts.activeScholarships || 0} Active Programs
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onLogoutClick}
          className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-red-600 bg-red-50/60 hover:bg-red-100/80 border border-red-200/80 transition shadow-2xs"
          title="Securely exit your provider portal"
        >
          <span className="text-red-600">{renderIcon("logout")}</span>
          {!collapsed && <span>Logout</span>}
        </button>

        {/* Desktop Collapse Toggle */}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex w-full items-center justify-center gap-2 rounded-xl py-1.5 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${
              collapsed ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
          {!collapsed && <span>Collapse Sidebar</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Sticky left) */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="sticky top-20 h-[calc(100vh-6rem)] rounded-3xl bg-white border border-slate-200/90 shadow-soft">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs lg:hidden animate-fade-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer Slide-over */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-lift transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            <span className="text-sm font-bold text-slate-900">Provider Navigation</span>
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
        </div>
      </div>
    </>
  );
}
