import { useMemo } from "react";
import DashboardHeader from "../dashboard/DashboardHeader";
import DashboardStats from "../dashboard/DashboardStats";
import ActionCenter from "../dashboard/ActionCenter";
import StatusDonut from "../dashboard/StatusDonut";
import DeadlineCalendar from "../dashboard/DeadlineCalendar";
import SavedDeadlinesCard from "../dashboard/SavedDeadlinesCard";
import ProfileCompletionCard from "../dashboard/ProfileCompletionCard";
import ApplicationMilestones from "../dashboard/ApplicationMilestones";
import { formatDate, formatFunding, deadlineLabel } from "../dashboard/constants";

export default function OverviewView({
  user,
  profile,
  data = {},
  stats = {},
  toasts,
  onNavigateTab,
  onApplyClick,
  onSaveToggle,
  isSaved,
  onWithdrawApplication,
  onSaveCoverLetter,
}) {
  const applications = data.applications || [];
  const recommendations = data.recommendations || [];
  const saved = data.saved || [];
  const topRecommendations = recommendations.slice(0, 3);
  const recentApplications = applications.slice(0, 3);

  const appliedSet = useMemo(() => {
    return new Set(
      applications.map((a) => a.scholarship?.id || a.scholarshipId).filter(Boolean)
    );
  }, [applications]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Personalized Greeting Header */}
      <DashboardHeader
        user={user}
        profile={profile}
        applications={applications}
        stats={stats}
        onQuickAction={(action) => {
          if (action === "explore") onNavigateTab("find-scholarships");
          if (action === "matches") onNavigateTab("recommendations");
          if (action === "profile") onNavigateTab("profile");
        }}
      />

      {/* KPI Stats Cards */}
      <DashboardStats
        stats={stats}
        onStatClick={(statKey) => {
          if (statKey === "matches" || statKey === "highMatches") onNavigateTab("recommendations");
          if (statKey === "saved") onNavigateTab("saved");
          if (statKey === "deadlines") onNavigateTab("saved");
        }}
      />

      {/* Main Grid Columns */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* Action Center with dynamic prompts */}
          <ActionCenter
            profile={profile}
            applications={data.applications}
            recommendations={data.recommendations}
            onAction={(action) => {
              if (action === "profile") onNavigateTab("profile");
              if (action === "academic") onNavigateTab("academic");
              if (action === "documents") onNavigateTab("documents");
              if (action === "explore") onNavigateTab("find-scholarships");
            }}
          />

          {/* Top Matches Preview */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Top Recommended for You</h3>
                <p className="text-xs text-slate-500">Personalized opportunities based on your GPA & field</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("recommendations")}
                className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
              >
                View all ({recommendations.length}) →
              </button>
            </div>
            {topRecommendations.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Complete your academic profile to receive personalized matches.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                {topRecommendations.map((rec) => {
                  const s = rec.scholarship;
                  const dLabel = deadlineLabel(s.deadline);
                  return (
                    <div key={s.id} className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-2xs transition hover:border-brand-200 hover:shadow-soft">
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span title={(rec.reasons || []).join(", ") || "Matched to your academic profile"} className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                            {rec.score}% Match
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] ${dLabel.className}`}>{dLabel.text}</span>
                        </div>
                        <h4 className="line-clamp-2 text-xs font-bold text-slate-900">{s.title}</h4>
                        <p className="mt-1 truncate text-[11px] text-slate-500">{s.provider}</p>
                        <p className="mt-1 truncate text-[11px] text-slate-400">{s.country || "International"} · {s.degreeLevel || "All degrees"}</p>
                        <p className="mt-2 text-xs font-bold text-brand-600">{formatFunding(s)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => onSaveToggle(s)}
                          className={`rounded-lg border p-1.5 text-xs transition ${isSaved(s.id) ? "border-amber-200 bg-amber-50 text-amber-600" : "border-slate-200 text-slate-400 hover:text-amber-600"}`}
                          title={isSaved(s.id) ? "Saved" : "Save scholarship"}
                        >
                          ★
                        </button>
                        <button
                          type="button"
                          onClick={() => onApplyClick(s)}
                          className="rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700"
                        >
                          View / Apply
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Application Pipeline Preview */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Application Pipeline</h3>
                <p className="text-xs text-slate-500">Your recent submissions and progress</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("applications")}
                className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
              >
                View all ({applications.length}) →
              </button>
            </div>
            {recentApplications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
                <p className="text-sm font-medium text-slate-600">No applications submitted yet</p>
                <p className="mt-1 text-xs text-slate-400">Start with one of your matched scholarships.</p>
                <button type="button" onClick={() => onNavigateTab("find-scholarships")} className="btn-primary mt-4 px-4 py-2 text-xs">
                  Find Scholarships
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentApplications.map((app) => (
                  <div key={app.id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 transition hover:border-slate-200">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{app.scholarship?.title}</h4>
                        <p className="mt-0.5 text-xs text-slate-500">{app.scholarship?.provider} · Applied {formatDate(app.appliedAt)}</p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        app.status === "ACCEPTED" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                        app.status === "REJECTED" ? "border-red-200 bg-red-50 text-red-700" :
                        app.status === "UNDER_REVIEW" ? "border-sky-200 bg-sky-50 text-sky-700" :
                        "border-amber-200 bg-amber-50 text-amber-700"
                      }`}>
                        {app.status === "PENDING" ? "Submitted" : app.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="mt-3">
                      <ApplicationMilestones application={app} status={app.status} appliedAt={app.appliedAt} scholarship={app.scholarship} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column */}
        <div className="space-y-6">
          {/* Profile Completion Ring */}
          <ProfileCompletionCard
            profile={profile}
            onCompleteClick={() => onNavigateTab("profile")}
          />

          {/* Status Donut Distribution */}
          <StatusDonut
            applications={data.applications}
            onSelectFilter={() => onNavigateTab("applications")}
          />

          {/* Deadline Calendar */}
          <DeadlineCalendar
            saved={data.saved}
            applications={data.applications}
            onSelectDate={() => onNavigateTab("saved")}
          />

          {/* Saved Deadlines List */}
          <SavedDeadlinesCard
            saved={saved}
            appliedMap={appliedSet}
            onApply={onApplyClick}
            onApplyClick={onApplyClick}
            onRemoveSaved={onSaveToggle}
          />
        </div>
      </div>
    </div>
  );
}
