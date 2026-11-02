import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import ApplicationMilestones from "./ApplicationMilestones";
import {
  ICON,
  STATUS,
  daysLeft,
  deadlineLabel,
  formatDate,
  formatFunding,
} from "./constants";

export default function ApplicationItem({
  application,
  expanded,
  onToggle,
  onWithdraw,
  onSaveLetter,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const status = STATUS[application.status] || STATUS.PENDING;
  const scholarship = application.scholarship || {};
  const deadline = deadlineLabel(scholarship.deadline);

  const canEdit =
    application.status === "PENDING" && daysLeft(scholarship.deadline) >= 0;
  const canWithdraw =
    application.status === "PENDING" || application.status === "UNDER_REVIEW";

  function startEditing() {
    setDraft(application.coverLetter || "");
    setEditing(true);
  }

  async function handleSaveLetter() {
    setBusy(true);
    const ok = await onSaveLetter(application.id, draft.trim());
    setBusy(false);
    if (ok) setEditing(false);
  }

  async function handleWithdraw() {
    setBusy(true);
    const ok = await onWithdraw(application.id);
    setBusy(false);
    if (ok) setConfirming(false);
  }

  return (
    <li
      className={`rounded-2xl border transition-all duration-200 ${
        expanded
          ? "border-brand-200 bg-brand-50/20 shadow-sm"
          : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50"
      }`}
    >
      {/* Header bar / accordion trigger */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`badge ${status.className}`}>{status.label}</span>
            <span className="text-xs text-slate-400">
              Applied {formatDate(application.appliedAt)}
            </span>
          </div>

          <h3 className="mt-1.5 truncate font-display text-base font-bold text-slate-900 sm:text-lg">
            {scholarship.title || "Untitled Scholarship"}
          </h3>

          <p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
            {scholarship.provider} • {formatFunding(scholarship)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className={`badge hidden sm:inline-flex ${deadline.className}`}>
            {deadline.text}
          </span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-transform duration-300 ${
              expanded ? "rotate-180 bg-brand-100 text-brand-700" : ""
            }`}
          >
            <Icon path={ICON.chevron} className="h-4 w-4" />
          </span>
        </div>
      </button>

      {/* Expanded Details */}
      {expanded && (
        <div className="animate-fade-in space-y-5 border-t border-slate-200/60 p-4 pt-5 sm:p-6">
          {/* Key attributes grid */}
          <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <dt className="text-[11px] font-semibold text-slate-400 uppercase">Country</dt>
              <dd className="mt-0.5 truncate text-sm font-bold text-slate-800">
                {scholarship.country || "All / Any"}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <dt className="text-[11px] font-semibold text-slate-400 uppercase">Degree</dt>
              <dd className="mt-0.5 truncate text-sm font-bold text-slate-800">
                {scholarship.degreeLevel || "Any Degree"}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <dt className="text-[11px] font-semibold text-slate-400 uppercase">Funding</dt>
              <dd className="mt-0.5 truncate text-sm font-bold text-brand-700">
                {formatFunding(scholarship)}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <dt className="text-[11px] font-semibold text-slate-400 uppercase">Deadline</dt>
              <dd className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <span>{formatDate(scholarship.deadline)}</span>
              </dd>
            </div>
          </dl>

          {/* Timeline */}
          <ApplicationMilestones application={application} />

          {/* Cover Letter Section */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                <Icon path={ICON.fileText} className="h-4 w-4 text-brand-600" />
                Submitted Cover Letter
              </h4>

              {canEdit && !editing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="cursor-pointer text-xs font-bold text-brand-600 hover:text-brand-800 hover:underline"
                >
                  Edit Cover Letter
                </button>
              )}
            </div>

            {editing ? (
              <div className="space-y-3">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={5}
                  maxLength={3000}
                  aria-label="Edit cover letter"
                  placeholder="Explain why you are an ideal applicant for this scholarship..."
                  className="input font-sans text-sm"
                />
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{draft.length} / 3000 characters</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      disabled={busy}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveLetter}
                      disabled={busy}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      {busy ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed whitespace-pre-line text-slate-600 sm:text-sm">
                {application.coverLetter || "No cover letter was submitted with this application."}
              </p>
            )}
          </div>

          {/* Actions & Confirm Withdrawal */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4">
            <Link
              to={`/scholarships/${scholarship.id}`}
              className="btn-secondary px-4 py-2 text-xs"
            >
              <Icon path={ICON.external} className="h-3.5 w-3.5 text-slate-500" />
              View Full Scholarship Details
            </Link>

            {canWithdraw && !confirming && (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-700"
              >
                Withdraw Application
              </button>
            )}

            {confirming && (
              <div className="animate-pop flex flex-wrap items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs">
                <span className="font-semibold text-red-800">
                  Withdraw this application? This cannot be undone.
                </span>
                <button
                  type="button"
                  onClick={handleWithdraw}
                  disabled={busy}
                  className="btn-danger px-3 py-1 text-xs"
                >
                  {busy ? "Withdrawing..." : "Yes, Withdraw"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={busy}
                  className="btn-secondary px-3 py-1 text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
