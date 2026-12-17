import {
  formatFunding,
  formatDate,
  daysLeft,
  APPLICATION_STATUSES,
} from "../providerConstants";

export default function ProviderOverviewView({
  stats,
  scholarships = [],
  applications = [],
  profile,
  isProviderVerified = false,
  onOpenCreateScholarship,
  onOpenEditScholarship,
  onOpenProfileModal,
  onSelectApplication,
  onNavigateTab,
}) {
  const activeScholarships = scholarships.filter((s) => s.isActive).slice(0, 4);
  const recentApplications = applications.slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 text-white p-6 sm:p-8 shadow-soft">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="chip bg-white/10 text-brand-200 border border-white/20 text-xs font-semibold">
                Provider Hub
              </span>
              {isProviderVerified ? (
                <span className="chip bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                  ✓ Verified Foundation
                </span>
              ) : (
                <span className="chip bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                  ⚠ Pending Admin Verification
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {profile?.organizationName || "Scholarship Provider"}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-brand-200 max-w-xl leading-relaxed">
              Monitor active scholarship listings, review candidate submissions, and award funding to high-potential students worldwide.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCreateScholarship}
              disabled={!isProviderVerified}
              title={!isProviderVerified ? "Admin verification is required before posting scholarships." : undefined}
              className="btn-primary bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-4 py-2.5 shadow-soft rounded-2xl disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProviderVerified ? "+ Post Scholarship" : "🔒 Post Scholarship"}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("applications")}
              className="btn-secondary bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs px-4 py-2.5 rounded-2xl"
            >
              Review Desk →
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="card p-4 sm:p-5 card-hover">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Active Programs
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
              {stats.activeScholarships}
            </span>
            <span className="chip bg-emerald-50 text-emerald-700 text-xs">Live</span>
          </div>
        </div>

        <div className="card p-4 sm:p-5 card-hover">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Total Applicants
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-brand-600">
              {stats.totalApplications}
            </span>
            <span className="chip bg-brand-50 text-brand-700 text-xs">Applicants</span>
          </div>
        </div>

        <div className="card p-4 sm:p-5 card-hover">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Shortlisted Candidates
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {stats.shortlistedCount}
            </span>
            <span className="chip bg-indigo-50 text-indigo-700 text-xs">Shortlisted</span>
          </div>
        </div>

        <div className="card p-4 sm:p-5 card-hover">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Upcoming Deadlines
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {stats.upcomingDeadlines}
            </span>
            <span className="chip bg-amber-50 text-amber-700 text-xs">Next 30 days</span>
          </div>
        </div>
      </section>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Submissions & Applications */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applications Desk Summary */}
          <div className="card p-5 sm:p-6 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Recent Applicant Submissions
                </h3>
                <p className="text-xs text-slate-500">
                  Latest candidates who applied to your scholarship programs
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab("applications")}
                className="text-xs font-semibold text-brand-600 hover:text-brand-800 transition"
              >
                View all ({applications.length}) →
              </button>
            </div>

            {recentApplications.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No applications received yet. As soon as students apply, they will appear here.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentApplications.map((app) => {
                  const statusConfig =
                    APPLICATION_STATUSES[app.status] || APPLICATION_STATUSES.PENDING;
                  const profileData = app.user?.profile || {};

                  return (
                    <div
                      key={app.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 rounded-xl px-2 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm shrink-0">
                          {app.user?.name?.charAt(0).toUpperCase() || "S"}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {app.user?.name}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${statusConfig.bgClass}`}
                            >
                              {statusConfig.label}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {profileData.university || app.user?.email} •{" "}
                            {app.scholarship?.title}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {profileData.gpa && (
                          <span className="chip bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                            GPA {Number(profileData.gpa).toFixed(2)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectApplication(app)}
                          className="btn-primary text-xs px-3 py-1.5"
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Programs Overview */}
          <div className="card p-5 sm:p-6 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Active Scholarship Programs
                </h3>
                <p className="text-xs text-slate-500">
                  Programs currently open for global student applications
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab("scholarships")}
                className="text-xs font-semibold text-brand-600 hover:text-brand-800 transition"
              >
                Manage all ({scholarships.length}) →
              </button>
            </div>

            {activeScholarships.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                You have no active scholarships running. Click "Post Scholarship" to launch one!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeScholarships.map((s) => {
                  const days = daysLeft(s.deadline);
                  const appCount = applications.filter(
                    (a) => a.scholarshipId === s.id
                  ).length;

                  return (
                    <div
                      key={s.id}
                      className="p-4 rounded-2xl border border-slate-200/90 hover:border-brand-300 transition bg-slate-50/50 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1.5">
                          <span className="text-emerald-700 font-bold">● Active</span>
                          <span
                            className={
                              days <= 7
                                ? "text-amber-700 font-bold"
                                : "text-slate-500"
                            }
                          >
                            {days < 0 ? "Expired" : `${days} days left`}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                          {s.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {s.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                        <span className="font-extrabold text-slate-900">
                          {formatFunding(s.fundingAmount, s.currency)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-brand-600 font-semibold mr-1">
                            {appCount} applicants
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenEditScholarship(s)}
                            className="btn-secondary text-[11px] px-2 py-1"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Organization Snapshot & Quick Tools */}
        <div className="space-y-6">
          {/* Organization Card */}
          <div className="card p-6 bg-white space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Organization Snapshot
            </span>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/40 border border-slate-200/90">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold text-lg shadow-soft">
                  {profile?.organizationName?.charAt(0).toUpperCase() || "O"}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {profile?.organizationName || "Your Organization"}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {profile?.country || "Global Provider"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-600 line-clamp-3">
                {profile?.description ||
                  "Complete your organization profile to showcase your educational mission and build trust with scholars."}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                <span className="text-brand-600 font-semibold">
                  {scholarships.length} Programs
                </span>
                <button
                  type="button"
                  onClick={onOpenProfileModal}
                  className="text-xs text-brand-700 font-bold hover:underline"
                >
                  Edit Profile →
                </button>
              </div>
            </div>

            {/* Quick Actions List */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={onOpenCreateScholarship}
                disabled={!isProviderVerified}
                title={!isProviderVerified ? "Admin verification is required before posting scholarships." : undefined}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 transition flex items-center justify-between text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{isProviderVerified ? "➕ Post New Scholarship" : "🔒 Post New Scholarship"}</span>
                <span className="text-slate-400">→</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("applications")}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 transition flex items-center justify-between text-xs font-semibold text-slate-700"
              >
                <span>📋 Review Pending Applicants</span>
                <span className="text-slate-400">→</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab("analytics")}
                className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 transition flex items-center justify-between text-xs font-semibold text-slate-700"
              >
                <span>📊 View Performance Reports</span>
                <span className="text-slate-400">→</span>
              </button>
            </div>
          </div>

          {/* Provider Reach & Matching Info */}
          <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 text-slate-900 p-6 shadow-soft space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-200 block">
              Global Matching Engine
            </span>
            <h4 className="text-lg font-extrabold text-white">
              Targeted Candidate Matching
            </h4>
            <p className="text-xs text-brand-100 leading-relaxed">
              When you post a scholarship, our algorithm directly surfaces it to students matching your specified degree level, field of study, and minimum GPA.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
