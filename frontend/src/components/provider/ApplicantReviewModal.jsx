import { useState, useEffect } from "react";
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
  const [reviewNotes, setReviewNotes] = useState(application?.feedback || "");

  // Evaluation Rubric State
  const [showEvaluationForm, setShowEvaluationForm] = useState(false);
  const [scoreAcademic, setScoreAcademic] = useState(85);
  const [scoreNeed, setScoreNeed] = useState(80);
  const [scoreLeadership, setScoreLeadership] = useState(90);
  const [recommendationStatus, setRecommendationStatus] = useState("HIGHLY_RECOMMENDED");

  // Detailed data (Documents & Confidential Letters)
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsData, setDetailsData] = useState({ documents: [], recommendationLetters: [] });
  const [cvPreviewUrl, setCvPreviewUrl] = useState("");
  const [cvPreviewError, setCvPreviewError] = useState("");
  const [cvIsPdf, setCvIsPdf] = useState(false);
  const [transcriptPreviewUrl, setTranscriptPreviewUrl] = useState("");
  const [transcriptPreviewError, setTranscriptPreviewError] = useState("");

  useEffect(() => {
    if (isOpen && application?.id) {
      setReviewNotes(application.feedback || "");
      setLoadingDetails(true);
      api
        .get(`/organizer/applications/${application.id}/details`)
        .then((res) => {
          setDetailsData({
            documents: res.data?.documents || [],
            recommendationLetters: res.data?.recommendationLetters || [],
          });
        })
        .catch(() => {})
        .finally(() => setLoadingDetails(false));
    }
  }, [isOpen, application]);

  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setCvPreviewUrl("");
    setCvPreviewError("");

    if (isOpen && application?.user?.profile?.isCvValidated) {
      api
        .get(`/provider/applications/${application.id}/cv`, {
          responseType: "blob",
        })
        .then((response) => {
          if (!active) return;
          objectUrl = URL.createObjectURL(response.data);
          setCvPreviewUrl(objectUrl);
          setCvIsPdf(response.data.type === "application/pdf");
        })
        .catch((requestError) => {
          if (!active || requestError.response?.status === 404) return;
          setCvPreviewError(readApiError(requestError, "Could not load the validated CV."));
        });
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, application?.id, application?.user?.profile?.isCvValidated]);

  useEffect(() => {
    let active = true;
    let objectUrl = "";
    setTranscriptPreviewUrl("");
    setTranscriptPreviewError("");

    if (isOpen && application?.user?.profile?.transcriptUrl) {
      api
        .get(`/provider/applications/${application.id}/transcript`, {
          responseType: "blob",
        })
        .then((response) => {
          if (!active) return;
          objectUrl = URL.createObjectURL(response.data);
          setTranscriptPreviewUrl(objectUrl);
        })
        .catch((requestError) => {
          if (!active || requestError.response?.status === 404) return;
          setTranscriptPreviewError(readApiError(requestError, "Could not load the applicant transcript."));
        });
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, application?.id, application?.user?.profile?.transcriptUrl]);

  if (!isOpen || !application) return null;

  const {
    id,
    status,
    appliedAt,
    coverLetter,
    statementOfPurpose,
    documentURL,
    user,
    scholarship,
  } = application;

  const profile = user?.profile || {};
  const currentStatusConfig =
    APPLICATION_STATUSES[status] || APPLICATION_STATUSES.PENDING;

  const overallCalculatedScore = (
    (Number(scoreAcademic) + Number(scoreNeed) + Number(scoreLeadership)) / 3
  ).toFixed(1);

  async function handleStatusChange(newStatus) {
    setUpdating(true);
    setError("");

    try {
      const res = await api.patch(`/provider/applications/${id}/status`, {
        status: newStatus,
        notes: reviewNotes.trim() || undefined,
      });
      const updated = res.data?.application || {
        ...application,
        status: newStatus,
        feedback: reviewNotes.trim() || undefined,
      };
      onStatusUpdated(updated);
    } catch (err) {
      setError(readApiError(err, "Failed to update applicant status."));
    } finally {
      setUpdating(false);
    }
  }

  async function handleSaveEvaluation(decision) {
    setUpdating(true);
    setError("");

    try {
      await api.post(`/organizer/applications/${id}/evaluate`, {
        scoreAcademic,
        scoreNeed,
        scoreLeadership,
        overallScore: Number(overallCalculatedScore),
        comments: reviewNotes.trim() || undefined,
        recommendationStatus,
        decision,
      });

      const updated = {
        ...application,
        status: decision || application.status,
        feedback: reviewNotes.trim() || undefined,
      };
      onStatusUpdated(updated);
      setShowEvaluationForm(false);
    } catch (err) {
      setError(readApiError(err, "Failed to save evaluation."));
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
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-lift border border-slate-200 animate-pop flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 px-6 py-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-brand-600/30 border border-brand-400/40 flex items-center justify-center text-xl font-bold text-white shadow-inner">
              {user?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">{user?.name || "Applicant"}</h2>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${currentStatusConfig.bgClass}`}>
                  {status}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Applied for <strong className="text-teal-300">{scholarship?.title}</strong> on {formatDate(appliedAt)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1 text-slate-800">
          {error && (
            <div className="p-3 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-2xl">
              {error}
            </div>
          )}

          {/* Quick Decision & Status Actions */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Application Decision & Status
              </span>
              <button
                type="button"
                onClick={() => setShowEvaluationForm(!showEvaluationForm)}
                className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                {showEvaluationForm ? "Hide Evaluation Rubric" : "📊 Open Candidate Evaluation Rubric"}
              </button>
            </div>

            {/* Quick Status Buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("UNDER_REVIEW")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  status === "UNDER_REVIEW" ? "bg-sky-600 text-white border-sky-600" : "bg-white text-sky-700 border-sky-300 hover:bg-sky-50"
                }`}
              >
                Mark Under Review
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("SHORTLISTED")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  status === "SHORTLISTED" ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white border-sky-400" : "bg-white text-sky-700 border-sky-200 hover:bg-sky-50"
                }`}
              >
                Shortlist
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("ACCEPTED")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  ["APPROVED", "ACCEPTED"].includes(status) ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                }`}
              >
                ✓ Accept & Award
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("MORE_INFO_REQUIRED")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  status === "MORE_INFO_REQUIRED" ? "bg-amber-600 text-white border-amber-600" : "bg-white text-amber-700 border-amber-300 hover:bg-amber-50"
                }`}
              >
                Request More Information
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusChange("REJECTED")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  status === "REJECTED" ? "bg-rose-600 text-white border-rose-600" : "bg-white text-rose-700 border-rose-300 hover:bg-rose-50"
                }`}
              >
                Decline Application
              </button>
            </div>

            {/* Evaluation Rubric Box */}
            {showEvaluationForm && (
              <div className="mt-4 p-5 rounded-2xl bg-white border border-blue-200 shadow-xs space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="font-extrabold text-sm text-slate-900">Multidimensional Scoring Rubric</h4>
                  <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                    Overall Score: {overallCalculatedScore} / 100
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Academic Rigor & GPA (0-100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoreAcademic}
                      onChange={(e) => setScoreAcademic(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Demonstrated Financial Need (0-100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoreNeed}
                      onChange={(e) => setScoreNeed(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Leadership & Community (0-100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={scoreLeadership}
                      onChange={(e) => setScoreLeadership(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Recommendation Assessment
                  </label>
                  <select
                    value={recommendationStatus}
                    onChange={(e) => setRecommendationStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="HIGHLY_RECOMMENDED">Highly Recommended for Scholarship Award</option>
                    <option value="RECOMMENDED">Recommended (Eligible for Final Shortlist)</option>
                    <option value="NOT_RECOMMENDED">Not Recommended</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleSaveEvaluation("APPROVED")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Save Score & Award Scholarship
                  </button>
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleSaveEvaluation()}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600 text-white text-xs font-bold cursor-pointer shadow-md shadow-sky-200/60"
                  >
                    Save Evaluation Score Only
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">
                Committee Feedback / Notes (Sent to Student)
              </label>
              <textarea
                rows={2}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Add feedback for the student or internal committee notes..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Confidential Recommendation Letters Submitted by Faculty */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Confidential Recommendation Letters ({detailsData.recommendationLetters?.length || 0})
              </h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                🔒 Provider Committee Access Only
              </span>
            </div>

            {detailsData.recommendationLetters && detailsData.recommendationLetters.length > 0 ? (
              <div className="space-y-3">
                {detailsData.recommendationLetters.map((letter) => (
                  <div key={letter.id} className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs text-indigo-950">
                        Recommendation by {letter.recommender?.name} ({letter.recommender?.email})
                      </span>
                      <span className="text-xs font-bold text-indigo-700 bg-white px-2.5 py-0.5 rounded-full border border-indigo-200">
                        Rating: {letter.rating} / 5 Stars
                      </span>
                    </div>

                    {letter.strengths && (
                      <p className="text-[11px] text-slate-600">
                        <strong>Identified Strengths:</strong> {letter.strengths}
                      </p>
                    )}

                    {letter.letterContent && (
                      <div className="bg-white p-3.5 rounded-xl border border-indigo-100 font-mono text-xs leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap text-slate-800">
                        {letter.letterContent}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic bg-slate-50 p-4 rounded-xl border border-slate-200">
                No recommendation letters have been submitted for this student & scholarship yet.
              </p>
            )}
          </div>

          {/* Student Profile Overview */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Academic & Contact Profile
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Email Address</span>
                <span className="text-xs font-semibold text-slate-900 break-all">{user?.email || "N/A"}</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Cumulative GPA</span>
                <span className="text-xs font-extrabold text-blue-700">
                  {profile.gpa !== null && profile.gpa !== undefined
                    ? `${Number(profile.gpa).toFixed(2)} / 4.0`
                    : "Not provided"}
                </span>
                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${
                    profile.gpaMatchedInCv === true
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {profile.gpaMatchedInCv === true
                    ? "✅ GPA Verified in CV"
                    : "⚠️ GPA Not Found in CV (Manual Check Required)"}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Fayda National ID</span>
                <span className="text-xs font-semibold text-slate-900">{user?.faydaId || "Not provided"}</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">University</span>
                <span className="text-xs font-semibold text-slate-900">{profile.university || "Not provided"}</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Major</span>
                <span className="text-xs font-semibold text-slate-900">{profile.fieldOfStudy || profile.major || "Not provided"}</span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Degree Level</span>
                <span className="text-xs font-semibold text-slate-900">{DEGREE_LABELS[profile.degreeLevel] || profile.degreeLevel || "Not provided"}</span>
              </div>
            </div>
          </div>

          {/* Statement of Purpose / Cover Letter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Candidate Statement of Purpose
            </h3>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 leading-relaxed text-xs text-slate-700 whitespace-pre-wrap">
              {statementOfPurpose || coverLetter || "No statement provided."}
            </div>
          </div>

          {/* Uploaded Verification Documents */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Automated CV Validation
            </h3>
            {profile.isCvValidated ? (
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-emerald-900">
                      Validated CV {profile.cvFileName ? `· ${profile.cvFileName}` : ""}
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-800">
                      Passed automated content checks. This is not a guarantee of authenticity.
                    </p>
                  </div>
                  {cvPreviewUrl && !cvIsPdf && (
                    <a
                      href={cvPreviewUrl}
                      download={profile.cvFileName || "applicant-cv.docx"}
                      className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200"
                    >
                      Download CV
                    </a>
                  )}
                </div>
                {cvPreviewUrl && cvIsPdf && (
                  <iframe
                    title={`${user?.name || "Applicant"} validated CV`}
                    src={cvPreviewUrl}
                    className="h-[420px] w-full rounded-xl border border-emerald-200 bg-white"
                  />
                )}
                {cvPreviewError && (
                  <p role="alert" className="text-xs font-medium text-rose-700">
                    {cvPreviewError}
                  </p>
                )}
                {!cvPreviewUrl && !cvPreviewError && (
                  <p className="text-xs text-emerald-800">Loading secure CV preview...</p>
                )}
              </div>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                No CV has passed the automated validation checks.
              </p>
            )}
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Transcript OCR &amp; GPA Check
            </h3>
            <div className={`space-y-3 rounded-2xl border p-4 ${
              profile.isTranscriptValidated
                ? profile.gpaMatchedInTranscript
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-amber-200 bg-amber-50"
                : "border-rose-200 bg-rose-50"
            }`}>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {profile.isTranscriptValidated
                    ? profile.gpaMatchedInTranscript
                      ? "Verified & GPA Matched"
                      : "GPA mismatch flagged for provider review"
                    : profile.transcriptUrl
                      ? "Transcript could not be verified as readable"
                      : "No transcript uploaded"}
                </p>
                {profile.gpa !== null && profile.gpa !== undefined && (
                  <p className="mt-1 text-[11px] text-slate-600">
                    Entered GPA: {Number(profile.gpa).toFixed(2)} / 4.0
                  </p>
                )}
                {profile.transcriptValidationNotes && (
                  <p className="mt-1 text-[11px] text-slate-600">{profile.transcriptValidationNotes}</p>
                )}
              </div>
              {transcriptPreviewUrl && profile.transcriptFileType === "PDF" && (
                <iframe
                  title={`${user?.name || "Applicant"} academic transcript`}
                  src={transcriptPreviewUrl}
                  className="h-[420px] w-full rounded-xl border border-slate-200 bg-white"
                />
              )}
              {transcriptPreviewUrl && profile.transcriptFileType === "IMAGE" && (
                <img
                  src={transcriptPreviewUrl}
                  alt={`${user?.name || "Applicant"} academic transcript`}
                  className="max-h-[420px] w-full rounded-xl border border-slate-200 bg-white object-contain"
                />
              )}
              {transcriptPreviewError && (
                <p role="alert" className="text-xs font-medium text-rose-700">
                  {transcriptPreviewError}
                </p>
              )}
              {profile.transcriptUrl && !transcriptPreviewUrl && !transcriptPreviewError && (
                <p className="text-xs text-slate-600">Loading secure transcript preview...</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Student Document Portfolio ({detailsData.documents?.length || 0})
            </h3>
            {detailsData.documents && detailsData.documents.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {detailsData.documents.map((d) => (
                  <div key={d.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{d.title}</p>
                      <span className="text-[10px] text-slate-500">
                        {d.documentType} · Status: <strong>{d.status}</strong>
                      </span>
                    </div>
                    {d.fileUrl && (
                      <a
                        href={d.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-300 text-blue-600 hover:border-blue-500 transition"
                      >
                        Inspect
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : documentURL ? (
              <div className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
                <span className="text-xs font-semibold text-slate-700">Attached Portfolio URL</span>
                <a
                  href={documentURL}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white"
                >
                  View Document
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No additional portfolio files attached.</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}
