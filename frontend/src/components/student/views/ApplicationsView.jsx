import { useState } from "react";
import {
  APPLICATION_STATUS_CONFIG,
  formatDate,
  formatFunding,
  downloadApplicationsCsv,
} from "../dashboard/constants";
import ApplicationMilestones from "../dashboard/ApplicationMilestones";

export default function ApplicationsView({
  applications = [],
  onWithdrawApplication,
  onSaveCoverLetter,
  onNavigateTab,
  addToast,
}) {
  const [filter, setFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);
  const [editingCoverLetterId, setEditingCoverLetterId] = useState(null);
  const [coverLetterDraft, setCoverLetterDraft] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);

  // Status Counts
  const counts = {
    ALL: applications.length,
    DRAFT: applications.filter((a) => a.status === "DRAFT").length,
    SUBMITTED: applications.filter((a) => a.status === "PENDING" || a.status === "SUBMITTED").length,
    UNDER_REVIEW: applications.filter((a) => a.status === "UNDER_REVIEW").length,
    SHORTLISTED: applications.filter((a) => a.status === "SHORTLISTED").length,
    ACCEPTED: applications.filter((a) => a.status === "ACCEPTED").length,
    REJECTED: applications.filter((a) => a.status === "REJECTED").length,
  };

  const filtered = applications.filter((app) => {
    if (filter === "ALL") return true;
    if (filter === "SUBMITTED") return app.status === "PENDING" || app.status === "SUBMITTED";
    return app.status === filter;
  });

  async function handleSaveCoverLetter(id) {
    const success = await onSaveCoverLetter(id, coverLetterDraft);
    if (success) {
      setEditingCoverLetterId(null);
    }
  }

  async function handleConfirmWithdraw(id) {
    const success = await onWithdrawApplication(id);
    setWithdrawingId(null);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header & Actions */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">My Applications</h2>
            <p className="text-xs text-slate-500">Track and manage all your submitted scholarship proposals</p>
          </div>

          <div className="flex items-center gap-2">
            {applications.length > 0 && (
              <button
                type="button"
                onClick={() => downloadApplicationsCsv(applications)}
                className="btn-secondary text-xs px-3 py-2 flex items-center gap-1.5"
                title="Download applications record as CSV"
              >
                <span>📥</span> Export CSV
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab("find-scholarships")}
              className="btn-primary text-xs px-4 py-2"
            >
              + Apply for New
            </button>
          </div>
        </div>

        {/* Status Guide / Legend */}
        <div className="rounded-2xl bg-slate-50/80 border border-slate-200/60 p-4">
          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-2">
            Application Status Meaning:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            {Object.entries(APPLICATION_STATUS_CONFIG).filter(([k]) => k !== "PENDING" && k !== "WITHDRAWN").map(([key, config]) => (
              <div key={key} className="flex items-start gap-2 bg-white rounded-xl p-2 border border-slate-100 shadow-2xs">
                <span className={`w-2 h-2 rounded-full mt-1 shrink-0 ${config.dotClass}`} />
                <div>
                  <span className="font-bold text-slate-800 block">{config.label}</span>
                  <span className="text-[10px] text-slate-500 leading-tight block">{config.meaning}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "ALL" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All ({counts.ALL})
          </button>
          <button
            type="button"
            onClick={() => setFilter("SUBMITTED")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "SUBMITTED" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 hover:bg-amber-100"
            }`}
          >
            Submitted ({counts.SUBMITTED})
          </button>
          <button
            type="button"
            onClick={() => setFilter("UNDER_REVIEW")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "UNDER_REVIEW" ? "bg-sky-600 text-white" : "bg-sky-50 text-sky-700 hover:bg-sky-100"
            }`}
          >
            Under Review ({counts.UNDER_REVIEW})
          </button>
          <button
            type="button"
            onClick={() => setFilter("SHORTLISTED")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "SHORTLISTED" ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-700 hover:bg-purple-100"
            }`}
          >
            Shortlisted ({counts.SHORTLISTED})
          </button>
          <button
            type="button"
            onClick={() => setFilter("ACCEPTED")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "ACCEPTED" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            Accepted ({counts.ACCEPTED})
          </button>
          <button
            type="button"
            onClick={() => setFilter("REJECTED")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "REJECTED" ? "bg-red-600 text-white" : "bg-red-50 text-red-700 hover:bg-red-100"
            }`}
          >
            Rejected ({counts.REJECTED})
          </button>
        </div>
      </div>

      {/* Applications List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">📋</span>
          <h3 className="text-base font-bold text-slate-900">No applications in this category</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Browse through open scholarships or explore your recommended matches to start an application.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("find-scholarships")}
            className="mt-4 btn-primary text-xs px-5 py-2.5"
          >
            Browse Scholarships
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const statusKey = app.status === "PENDING" ? "SUBMITTED" : app.status;
            const config = APPLICATION_STATUS_CONFIG[statusKey] || APPLICATION_STATUS_CONFIG.SUBMITTED;
            const isExpanded = expandedId === app.id;
            const isEditingCover = editingCoverLetterId === app.id;

            return (
              <div
                key={app.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:border-slate-300 transition"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-brand-600 uppercase tracking-wide">
                      {app.scholarship?.provider || "Scholarship Provider"}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">
                      {app.scholarship?.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Applied on {formatDate(app.appliedAt)} • Deadline: {formatDate(app.scholarship?.deadline)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-medium block">Award Amount</span>
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatFunding(app.scholarship || {})}
                      </span>
                    </div>

                    <span className={`text-xs px-3 py-1 rounded-full font-bold border ${config.badgeClass}`}>
                      {config.label}
                    </span>
                  </div>
                </div>

                {/* Milestone Progress Bar */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <ApplicationMilestones application={app} status={app.status} appliedAt={app.appliedAt} scholarship={app.scholarship} />
                </div>

                {/* Cover Letter & Documents Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : app.id)}
                      className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                    >
                      {isExpanded ? "Hide Details ▲" : "View Details & Cover Letter ▼"}
                    </button>

                    {app.documentURL && (
                      <a
                        href={app.documentURL}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-slate-600 hover:text-brand-600 flex items-center gap-1"
                      >
                        📄 Attached Document
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  {app.status !== "WITHDRAWN" && app.status !== "ACCEPTED" && app.status !== "REJECTED" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCoverLetterId(app.id);
                          setCoverLetterDraft(app.coverLetter || "");
                        }}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
                      >
                        Edit Cover Letter
                      </button>

                      <button
                        type="button"
                        onClick={() => setWithdrawingId(app.id)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 px-2.5 py-1 rounded-lg border border-red-200 hover:bg-red-50 transition"
                      >
                        Withdraw
                      </button>
                    </div>
                  )}
                </div>

                {/* Expanded Details Drawer */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-fade-in text-xs text-slate-700">
                    <div>
                      <span className="font-bold text-slate-800 uppercase tracking-wider block mb-1">
                        Submitted Cover Letter / Statement:
                      </span>
                      <p className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {app.coverLetter || "No cover letter submitted with this application."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Current Stage</span>
                        <span className="text-xs font-bold text-slate-800">{config.label}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Field of Study</span>
                        <span className="text-xs font-bold text-slate-800">{app.scholarship?.fieldOfStudy || "Any"}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Destination</span>
                        <span className="text-xs font-bold text-slate-800">{app.scholarship?.country || "Worldwide"}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase">Application ID</span>
                        <span className="text-xs font-bold text-slate-800">#APP-{app.id}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Cover Letter Modal */}
      {editingCoverLetterId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-lift border border-slate-200 animate-pop space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Update Cover Letter</h3>
              <button
                type="button"
                onClick={() => setEditingCoverLetterId(null)}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
              >
                ✕
              </button>
            </div>

            <textarea
              rows="6"
              value={coverLetterDraft}
              onChange={(e) => setCoverLetterDraft(e.target.value)}
              className="input text-xs resize-y"
              placeholder="Refine your statement or motivation for the selection committee..."
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCoverLetterId(null)}
                className="btn-secondary text-xs px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveCoverLetter(editingCoverLetterId)}
                className="btn-primary text-xs px-4 py-2"
              >
                Save Statement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Confirmation Modal */}
      {withdrawingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lift border border-slate-200 animate-pop space-y-4 text-center">
            <span className="text-4xl block">⚠️</span>
            <h3 className="text-base font-bold text-slate-900">Withdraw Application?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to withdraw this application? This action notifies the scholarship provider that you are no longer participating.
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setWithdrawingId(null)}
                className="btn-secondary text-xs px-4 py-2"
              >
                Keep Application
              </button>
              <button
                type="button"
                onClick={() => handleConfirmWithdraw(withdrawingId)}
                className="btn-danger text-xs px-4 py-2"
              >
                Confirm Withdrawal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
