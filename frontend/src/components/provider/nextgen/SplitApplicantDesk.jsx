import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileSearch,
  Filter,
  GraduationCap,
  Search,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import api from "../../../api";
import RadialGauge from "../../student/nextgen/RadialGauge";
import { DEGREE_DISPLAY, getProviderInitials } from "../../student/nextgen/mockStudentData";
import { readApiError } from "../providerConstants";
import {
  EXECUTIVE_STATUS_STYLE,
  getCandidateAuditStatus,
} from "./mockProviderData";

const STATUS_FILTERS = [
  { id: "ALL", label: "All" },
  { id: "PENDING", label: "Pending" },
  { id: "SHORTLISTED", label: "Shortlisted" },
  { id: "ACCEPTED", label: "Accepted" },
  { id: "REJECTED", label: "Rejected" },
];

export default function SplitApplicantDesk({
  applications = [],
  scholarships = [],
  initialScholarshipFilter = "ALL",
  demoMode,
  onStatusUpdated,
  addToast,
}) {
  const [scholarshipFilter, setScholarshipFilter] = useState(initialScholarshipFilter);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [docTab, setDocTab] = useState("cv"); // "cv" | "transcript"
  const [feedbackMap, setFeedbackMap] = useState({});
  const [busyDecision, setBusyDecision] = useState(false);
  const [detailCache, setDetailCache] = useState({});

  const effectiveScholarshipFilter =
    scholarshipFilter !== "ALL" || initialScholarshipFilter === "ALL"
      ? scholarshipFilter
      : initialScholarshipFilter;

  // Filter & automatically sort descending by AI Match Score (%)
  const sortedCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...applications]
      .filter((app) => {
        const schId = String(app.scholarshipId || app.scholarship?.id || "");
        if (effectiveScholarshipFilter !== "ALL" && schId !== String(effectiveScholarshipFilter)) {
          return false;
        }
        if (statusFilter !== "ALL") {
          if (statusFilter === "PENDING") {
            if (!["PENDING", "SUBMITTED", "UNDER_REVIEW"].includes(app.status)) return false;
          } else if (statusFilter === "ACCEPTED") {
            if (!["ACCEPTED", "APPROVED"].includes(app.status)) return false;
          } else if (app.status !== statusFilter) {
            return false;
          }
        }
        if (q) {
          const hay = [
            app.user?.name,
            app.user?.email,
            app.user?.profile?.university,
            app.user?.profile?.major,
            app.scholarship?.title,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
  }, [applications, effectiveScholarshipFilter, statusFilter, searchQuery]);

  const activeCandidate = useMemo(() => {
    if (sortedCandidates.length === 0) return null;
    return sortedCandidates.find((c) => c.id === selectedId) || sortedCandidates[0];
  }, [sortedCandidates, selectedId]);

  // Fetch deeper details (documents / letters) when connected to live backend
  useEffect(() => {
    if (!activeCandidate || demoMode || detailCache[activeCandidate.id]) return;

    let cancelled = false;
    api
      .get(`/organizer/applications/${activeCandidate.id}/details`)
      .then((res) => {
        if (cancelled || !res.data?.application) return;
        setDetailCache((prev) => ({
          ...prev,
          [activeCandidate.id]: {
            documents: res.data.documents || [],
            recommendationLetters: res.data.recommendationLetters || [],
          },
        }));
      })
      .catch(() => {
        // Silent fallback to candidate summary already loaded
      });

    return () => {
      cancelled = true;
    };
  }, [activeCandidate, demoMode, detailCache]);

  const currentFeedback = activeCandidate
    ? feedbackMap[activeCandidate.id] ?? activeCandidate.providerFeedback ?? ""
    : "";

  async function handleDecision(nextStatus) {
    if (!activeCandidate || busyDecision) return;

    setBusyDecision(true);
    const note = currentFeedback.trim();

    if (demoMode) {
      const updated = {
        ...activeCandidate,
        status: nextStatus,
        providerFeedback: note || activeCandidate.providerFeedback,
        decisionDate: new Date().toISOString(),
      };
      onStatusUpdated(updated);
      setBusyDecision(false);
      return;
    }

    try {
      const res = await api.put(`/organizer/applications/${activeCandidate.id}/status`, {
        status: nextStatus,
        providerFeedback: note || undefined,
      });
      const updated = res.data?.application || {
        ...activeCandidate,
        status: nextStatus,
        providerFeedback: note,
      };
      onStatusUpdated({
        ...activeCandidate,
        ...updated,
        user: updated.user || activeCandidate.user,
        scholarship: updated.scholarship || activeCandidate.scholarship,
        matchScore: activeCandidate.matchScore,
      });
    } catch (err) {
      addToast(readApiError(err, "Failed to update candidate status."), "error");
    } finally {
      setBusyDecision(false);
    }
  }

  function handleTabKeyDown(event) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setDocTab((prev) => (prev === "cv" ? "transcript" : "cv"));
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Filter Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60">
            <Filter className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <label htmlFor="ats-scholarship-filter" className="sr-only">
              Filter by Scholarship
            </label>
            <select
              id="ats-scholarship-filter"
              value={effectiveScholarshipFilter}
              onChange={(e) => {
                setScholarshipFilter(e.target.value);
                setSelectedId(null);
              }}
              className="max-w-[230px] cursor-pointer bg-transparent font-bold text-slate-900 focus:outline-none dark:text-slate-100"
            >
              <option value="ALL">All Scholarships ({applications.length})</option>
              {scholarships.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 sm:min-w-[220px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter candidate, university, major..."
              aria-label="Filter candidates"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-white hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split-Screen ATS Grid */}
      {sortedCandidates.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <UserCheck className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
          <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-slate-50">
            No candidates match these criteria
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Switch scholarship or status filters above to review the rest of your applicant pool.
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN (5/12): Candidate Queue Sorted by AI Match Score Descending */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-extrabold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                Ranked Candidates ({sortedCandidates.length})
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#047857]">
                <Sparkles className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                Sorted by AI Match %
              </span>
            </div>

            <div className="space-y-2.5 lg:max-h-[calc(100dvh-15rem)] lg:overflow-y-auto lg:pr-1">
              {sortedCandidates.map((candidate) => {
                const isSelected = activeCandidate?.id === candidate.id;
                const profile = candidate.user?.profile || {};
                const audit = getCandidateAuditStatus(candidate);
                const statusCfg =
                  EXECUTIVE_STATUS_STYLE[candidate.status] || EXECUTIVE_STATUS_STYLE.PENDING;
                const score = candidate.matchScore ?? 85;
                const gpaDisplay =
                  profile.gpa !== null && profile.gpa !== undefined
                    ? Number(profile.gpa).toFixed(2)
                    : "—";

                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => setSelectedId(candidate.id)}
                    aria-pressed={isSelected}
                    className={`w-full cursor-pointer rounded-3xl border p-4 text-left transition-all duration-200 ${
                      isSelected
                        ? "border-[#047857] bg-white shadow-[0_12px_28px_-10px_rgba(4,120,87,0.2)] ring-2 ring-[#D1FAE5]"
                        : "border-[#E7E5E4] bg-white hover:border-[#D6D3D1] hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold ${
                            isSelected
                              ? "bg-[#047857] text-white"
                              : "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                          }`}
                        >
                          {getProviderInitials(candidate.user?.name || "Student")}
                        </span>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold text-[#1C1917]">
                            {candidate.user?.name || "Applicant"}
                          </h3>
                          <p className="truncate text-xs font-medium text-[#57534E]">
                            {profile.university || "Accredited University"}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="font-bold text-[#1C1917] tabular-nums">
                              GPA {gpaDisplay}
                            </span>
                            <span className="text-[#E7E5E4]">•</span>
                            <span className="truncate text-[#57534E]">
                              {profile.major || "STEM"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <RadialGauge
                        value={score}
                        size={52}
                        strokeWidth={5}
                        trackColor="#D1FAE5"
                        progressColor={score >= 85 ? "#10B981" : "#D97706"}
                        textColor="#1C1917"
                        sublabel=""
                      />
                    </div>

                    {/* Automated Audit Badges + Status */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E5E4]/70 pt-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            audit.cvOk
                              ? "bg-[#D1FAE5]/70 text-[#047857]"
                              : "bg-[#FEF3C7] text-[#D97706]"
                          }`}
                        >
                          {audit.cvOk ? (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          )}
                          {audit.cvOk ? "CV Validated" : "CV Pending"}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            audit.mismatch
                              ? "bg-[#FEF3C7] text-[#D97706]"
                              : "bg-[#D1FAE5]/70 text-[#047857]"
                          }`}
                        >
                          {audit.mismatch ? (
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          )}
                          {audit.mismatch ? "GPA Mismatch" : "Transcript GPA Matched"}
                        </span>
                      </div>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${statusCfg.pillClass}`}
                      >
                        {statusCfg.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN (7/12): Instant Document & Decision Viewer */}
          {activeCandidate && (
            <section
              aria-label="Selected Candidate Review Panel"
              className="rounded-3xl border border-[#E7E5E4] bg-white shadow-[0_8px_32px_-12px_rgba(28,25,23,0.1)] lg:sticky lg:top-24 lg:col-span-7"
            >
              {(() => {
                const profile = activeCandidate.user?.profile || {};
                const scholarship = activeCandidate.scholarship || {};
                const audit = getCandidateAuditStatus(activeCandidate);
                const statusCfg =
                  EXECUTIVE_STATUS_STYLE[activeCandidate.status] || EXECUTIVE_STATUS_STYLE.PENDING;
                const gpaNum =
                  profile.gpa !== null && profile.gpa !== undefined ? Number(profile.gpa) : null;
                const minGpaNum =
                  scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
                    ? Number(scholarship.minimumGPA)
                    : null;
                const cachedExtra = detailCache[activeCandidate.id];

                return (
                  <div className="divide-y divide-[#E7E5E4]">
                    {/* Candidate Header */}
                    <div className="p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-sm font-extrabold text-white">
                            {getProviderInitials(activeCandidate.user?.name || "A")}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-lg font-extrabold tracking-tight text-[#1C1917]">
                                {activeCandidate.user?.name}
                              </h2>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${statusCfg.pillClass}`}
                              >
                                {statusCfg.label}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs font-medium text-[#57534E]">
                              {profile.university || "University"} · {profile.major || "Computer Science"} ·{" "}
                              {DEGREE_DISPLAY[profile.degreeLevel] || profile.degreeLevel || "Graduate"}
                            </p>
                            <p className="mt-1 text-[11px] font-bold text-[#047857]">
                              Applying for: {scholarship.title}
                            </p>
                          </div>
                        </div>

                        <RadialGauge
                          value={activeCandidate.matchScore ?? 85}
                          size={72}
                          strokeWidth={6}
                          trackColor="#D1FAE5"
                          progressColor={(activeCandidate.matchScore ?? 85) >= 85 ? "#10B981" : "#D97706"}
                          sublabel="Match"
                        />
                      </div>

                      {/* GPA & Academic Verification Strip */}
                      <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] p-3.5 text-xs">
                        <div>
                          <span className="block text-[10px] font-bold text-[#57534E] uppercase">
                            Candidate GPA
                          </span>
                          <span
                            className={`mt-0.5 block text-sm font-extrabold tabular-nums ${
                              audit.mismatch ? "text-[#D97706]" : "text-[#047857]"
                            }`}
                          >
                            {gpaNum !== null ? `${gpaNum.toFixed(2)} / 4.00` : "Not reported"}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-[#57534E] uppercase">
                            Program Cutoff
                          </span>
                          <span className="mt-0.5 block text-sm font-extrabold text-[#1C1917] tabular-nums">
                            {minGpaNum !== null ? `${minGpaNum.toFixed(2)} min` : "Open"}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-[#57534E] uppercase">
                            Audit Result
                          </span>
                          <span
                            className={`mt-0.5 inline-flex items-center gap-1 text-xs font-extrabold ${
                              audit.mismatch ? "text-[#D97706]" : "text-[#047857]"
                            }`}
                          >
                            {audit.mismatch ? "GPA Mismatch" : "OCR & CV Cleared"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Accessible Tab Switcher: CV Preview vs OCR-Verified Transcript */}
                    <div className="px-6 pt-3">
                      <div
                        role="tablist"
                        aria-label="Candidate verification documents"
                        onKeyDown={handleTabKeyDown}
                        className="flex gap-2 border-b border-[#E7E5E4]"
                      >
                        <button
                          type="button"
                          role="tab"
                          id="tab-cv-preview"
                          aria-selected={docTab === "cv"}
                          onClick={() => setDocTab("cv")}
                          className={`provider-tab inline-flex cursor-pointer items-center gap-2 px-3 py-2.5 text-xs font-extrabold transition ${
                            docTab === "cv" ? "text-[#047857]" : "text-[#57534E] hover:text-[#1C1917]"
                          }`}
                        >
                          <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                          CV Preview
                        </button>
                        <button
                          type="button"
                          role="tab"
                          id="tab-transcript-ocr"
                          aria-selected={docTab === "transcript"}
                          onClick={() => setDocTab("transcript")}
                          className={`provider-tab inline-flex cursor-pointer items-center gap-2 px-3 py-2.5 text-xs font-extrabold transition ${
                            docTab === "transcript"
                              ? "text-[#047857]"
                              : "text-[#57534E] hover:text-[#1C1917]"
                          }`}
                        >
                          <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                          OCR-Verified Academic Transcript
                        </button>
                      </div>

                      {/* Tab Panel 1: CV Preview */}
                      <div
                        role="tabpanel"
                        aria-labelledby="tab-cv-preview"
                        hidden={docTab !== "cv"}
                        tabIndex={docTab === "cv" ? 0 : undefined}
                        className="py-4"
                      >
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] p-3.5">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                                  audit.cvOk
                                    ? "bg-[#D1FAE5] text-[#047857]"
                                    : "bg-[#FEF3C7] text-[#D97706]"
                                }`}
                              >
                                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div>
                                <p className="text-xs font-extrabold text-[#1C1917]">
                                  {profile.cvFileName || "Curriculum_Vitae.pdf"}
                                </p>
                                <p className="text-[11px] text-[#57534E]">
                                  {profile.cvValidationNotes ||
                                    "Automated CV parser validated academic timeline and skill keywords."}
                                </p>
                              </div>
                            </div>

                            {profile.cvUrl && !demoMode && (
                              <a
                                href={profile.cvUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-white px-3 py-1.5 text-[11px] font-bold text-[#047857] hover:border-[#047857]"
                              >
                                Open PDF
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>

                          {activeCandidate.coverLetter && (
                            <div>
                              <h3 className="text-[11px] font-extrabold tracking-wider text-[#57534E] uppercase">
                                Candidate Statement of Purpose
                              </h3>
                              <p className="mt-1.5 rounded-2xl border border-[#E7E5E4] bg-white p-3.5 text-xs leading-relaxed text-[#1C1917]">
                                {activeCandidate.coverLetter}
                              </p>
                            </div>
                          )}

                          {profile.skills && (
                            <div>
                              <h3 className="text-[11px] font-extrabold tracking-wider text-[#57534E] uppercase">
                                Verified Technical & Research Skills
                              </h3>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {String(profile.skills)
                                  .split(",")
                                  .map((skill) => skill.trim())
                                  .filter(Boolean)
                                  .map((skill) => (
                                    <span
                                      key={skill}
                                      className="rounded-full border border-[#E7E5E4] bg-[#F9F8F6] px-2.5 py-1 text-[11px] font-semibold text-[#1C1917]"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Tab Panel 2: OCR-Verified Academic Transcript */}
                      <div
                        role="tabpanel"
                        aria-labelledby="tab-transcript-ocr"
                        hidden={docTab !== "transcript"}
                        tabIndex={docTab === "transcript" ? 0 : undefined}
                        className="py-4"
                      >
                        <div className="space-y-4">
                          <div
                            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                              audit.mismatch
                                ? "border-[#D97706]/35 bg-[#FEF3C7]/60"
                                : "border-[#047857]/30 bg-[#D1FAE5]/40"
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                  audit.mismatch
                                    ? "bg-[#D97706] text-white"
                                    : "bg-[#047857] text-white"
                                }`}
                              >
                                {audit.mismatch ? (
                                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                                )}
                              </span>
                              <div>
                                <p className="text-xs font-extrabold text-[#1C1917]">
                                  {profile.transcriptFileName || "Official_Academic_Transcript.pdf"}
                                </p>
                                <p className="mt-0.5 text-[11px] leading-relaxed text-[#57534E]">
                                  {profile.transcriptValidationNotes ||
                                    "OCR extracted institutional registrar seal and verified cumulative GPA."}
                                </p>
                              </div>
                            </div>

                            {profile.transcriptUrl && !demoMode && (
                              <a
                                href={profile.transcriptUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#047857] shadow-2xs hover:bg-[#F9F8F6]"
                              >
                                View Scan
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>

                          <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] p-4 text-xs">
                            <div>
                              <dt className="text-[10px] font-bold text-[#57534E] uppercase">
                                Institution
                              </dt>
                              <dd className="mt-0.5 font-bold text-[#1C1917]">
                                {profile.university || "Accredited University"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[10px] font-bold text-[#57534E] uppercase">
                                Graduation Cohort
                              </dt>
                              <dd className="mt-0.5 font-bold text-[#1C1917] tabular-nums">
                                Class of {profile.graduationYear || "2026"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[10px] font-bold text-[#57534E] uppercase">
                                OCR GPA Match
                              </dt>
                              <dd
                                className={`mt-0.5 font-extrabold ${
                                  audit.mismatch ? "text-[#D97706]" : "text-[#047857]"
                                }`}
                              >
                                {audit.mismatch ? "Discrepancy Flagged" : "Exact Match Confirmed"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[10px] font-bold text-[#57534E] uppercase">
                                Recommendation Letters
                              </dt>
                              <dd className="mt-0.5 font-bold text-[#1C1917]">
                                {cachedExtra?.recommendationLetters?.length
                                  ? `${cachedExtra.recommendationLetters.length} confidential letter(s)`
                                  : "Attached in packet"}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    </div>

                    {/* One-Click Admissions Decision Bar */}
                    <div className="space-y-3 bg-[#F9F8F6]/70 p-6">
                      <div>
                        <label
                          htmlFor="ats-feedback-note"
                          className="mb-1.5 block text-[11px] font-bold tracking-wider text-[#57534E] uppercase"
                        >
                          Admissions Feedback Note (Optional)
                        </label>
                        <textarea
                          id="ats-feedback-note"
                          rows={2}
                          value={currentFeedback}
                          onChange={(e) =>
                            setFeedbackMap((prev) => ({
                              ...prev,
                              [activeCandidate.id]: e.target.value,
                            }))
                          }
                          placeholder="Add interview invitation notes, scholarship conditions, or decision rationale..."
                          className="w-full rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2 text-xs text-[#1C1917] placeholder:text-[#57534E]/60 focus:border-[#047857] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <span className="text-[11px] font-medium text-[#57534E]">
                          One-click decision notifies candidate & syncs audit log
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busyDecision}
                            onClick={() => handleDecision("SHORTLISTED")}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 to-cyan-50 px-4 py-2 text-xs font-extrabold text-sky-700 shadow-sm transition hover:from-sky-100 hover:to-cyan-100 disabled:opacity-50"
                          >
                            <Award className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                            Shortlist
                          </button>

                          <button
                            type="button"
                            disabled={busyDecision}
                            onClick={() => handleDecision("ACCEPTED")}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-sky-200/60 transition hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
                            Accept
                          </button>

                          <button
                            type="button"
                            disabled={busyDecision}
                            onClick={() => handleDecision("REJECTED")}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[#BE123C]/25 bg-[#FFE4E6] px-4 py-2 text-xs font-extrabold text-[#BE123C] transition hover:bg-[#FECDD3] disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
