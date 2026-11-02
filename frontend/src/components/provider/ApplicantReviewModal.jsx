import { useState } from "react";
import api from "../../api";
import {
  APPLICATION_STATUSES,
  DEGREE_LABELS,
  formatDate,
  readApiError,
} from "./providerConstants";

export default function ApplicantReviewModal({
  isOpen,
  onClose,
  application,
  onStatusUpdated,
}) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !application) return null;

  const {
    id,
    status,
    appliedAt,
    coverLetter,
    documentURL,
    user,
    scholarship,
  } = application;

  const profile = user?.profile || {};
  const currentStatusConfig =
    APPLICATION_STATUSES[status] || APPLICATION_STATUSES.PENDING;

  async function handleStatusChange(newStatus) {
    if (newStatus === status) return;
    setUpdating(true);
    setError("");

    try {
      const res = await api.put(`/organizer/applications/${id}/status`, {
        status: newStatus,
      });
      const updated = res.data?.application || { ...application, status: newStatus };
      onStatusUpdated(updated);
    } catch (err) {
      setError(readApiError(err, "Failed to update applicant status."));
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-lift border border-slate-200 animate-pop flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 px-6 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-600/30 border border-brand-400/40 flex items-center justify-center text-xl font-bold text-white shadow-inner">
              {user?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">{user?.name || "Applicant"}</h2>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${currentStatusConfig.bgClass}`}
                >
                  {currentStatusConfig.label}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Applied for <span className="text-brand-300 font-medium">{scholarship?.title}</span> on{" "}
                {formatDate(appliedAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-slate-800">
          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl">
              {error}
            </div>
          )}

          {/* Quick Decision Bar */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Update Candidate Application Status
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={updating || status === "UNDER_REVIEW"}
                onClick={() => handleStatusChange("UNDER_REVIEW")}
                className={`btn text-xs px-3.5 py-2 ${
                  status === "UNDER_REVIEW"
                    ? "bg-sky-600 text-white"
                    : "bg-white text-sky-700 border border-sky-300 hover:bg-sky-50"
                }`}
              >
                Mark Under Review
              </button>
              <button
                type="button"
                disabled={updating || status === "ACCEPTED"}
                onClick={() => handleStatusChange("ACCEPTED")}
                className={`btn text-xs px-3.5 py-2 ${
                  status === "ACCEPTED"
                    ? "bg-emerald-600 text-white"
                    : "bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-50"
                }`}
              >
                Accept / Award
              </button>
              <button
                type="button"
                disabled={updating || status === "REJECTED"}
                onClick={() => handleStatusChange("REJECTED")}
                className={`btn text-xs px-3.5 py-2 ${
                  status === "REJECTED"
                    ? "bg-red-600 text-white"
                    : "bg-white text-red-700 border border-red-300 hover:bg-red-50"
                }`}
              >
                Decline Application
              </button>
              <button
                type="button"
                disabled={updating || status === "PENDING"}
                onClick={() => handleStatusChange("PENDING")}
                className={`btn text-xs px-3.5 py-2 ${
                  status === "PENDING"
                    ? "bg-slate-700 text-white"
                    : "bg-white text-slate-600 border border-slate-300 hover:bg-slate-50"
                }`}
              >
                Reset to Pending
              </button>
            </div>
          </div>

          {/* Student Profile Overview */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
              Academic & Contact Profile
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Email Address</span>
                <span className="text-sm font-semibold text-slate-900 break-all">
                  {user?.email || "N/A"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Phone</span>
                <span className="text-sm font-semibold text-slate-900">
                  {profile.phone || "Not provided"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Country</span>
                <span className="text-sm font-semibold text-slate-900">
                  {profile.country || "Not provided"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">University / School</span>
                <span className="text-sm font-semibold text-slate-900">
                  {profile.university || "Not provided"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Degree Level</span>
                <span className="text-sm font-semibold text-slate-900">
                  {DEGREE_LABELS[profile.degreeLevel] || profile.degreeLevel || "Not provided"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Current GPA</span>
                <span className="text-sm font-semibold text-brand-600">
                  {profile.gpa !== null && profile.gpa !== undefined
                    ? `${Number(profile.gpa).toFixed(2)} / 4.0`
                    : "Not reported"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Major / Program</span>
                <span className="text-sm font-semibold text-slate-900">
                  {profile.major || "Not provided"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Graduation Year</span>
                <span className="text-sm font-semibold text-slate-900">
                  {profile.graduationYear || "N/A"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <span className="text-xs text-slate-500 block">Language</span>
                <span className="text-sm font-semibold text-slate-900">
                  {profile.language || "Not provided"}
                </span>
              </div>
            </div>

            {(profile.skills || profile.interests) && (
              <div className="mt-3 space-y-2">
                {profile.skills && (
                  <div className="text-xs">
                    <span className="font-semibold text-slate-700">Skills: </span>
                    <span className="text-slate-600">{profile.skills}</span>
                  </div>
                )}
                {profile.interests && (
                  <div className="text-xs">
                    <span className="font-semibold text-slate-700">Research & Academic Interests: </span>
                    <span className="text-slate-600">{profile.interests}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cover Letter / Statement */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
              Candidate Statement / Cover Letter
            </h3>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 leading-relaxed text-sm text-slate-700 whitespace-pre-wrap">
              {coverLetter || "No cover letter submitted for this application."}
            </div>
          </div>

          {/* Attached Supporting Documents */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
              Attached Verification & Documents
            </h3>
            {documentURL ? (
              <div className="flex items-center justify-between p-4 rounded-2xl border border-brand-200 bg-brand-50/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Application Portfolio / Transcripts
                    </p>
                    <p className="text-xs text-slate-500 truncate max-w-sm">
                      {documentURL}
                    </p>
                  </div>
                </div>
                <a
                  href={documentURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-xs px-4 py-2"
                >
                  View Document
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                No external document link attached.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary px-6 py-2.5"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
