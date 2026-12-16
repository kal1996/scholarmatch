import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  FileSearch,
  GraduationCap,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import SmartImage from "./SmartImage";
import RadialGauge from "./RadialGauge";
import { attachBackdropLightDismiss, closeDialogWithAnimation } from "./dialogUtils";
import {
  DEGREE_DISPLAY,
  computeMatchBreakdown,
  formatScholarshipFunding,
  getDaysRemaining,
  getDeadlineBadge,
  getProviderInitials,
} from "./mockStudentData";

const DOC_LABELS = {
  ACADEMIC_TRANSCRIPT: "Official Academic Transcript",
  CURRICULUM_VITAE: "Curriculum Vitae (CV)",
  PERSONAL_STATEMENT: "Statement of Purpose",
  RECOMMENDATION_LETTER: "Academic Recommendation Letter",
  ACADEMIC_CERTIFICATE: "Degree / Academic Certificate",
  IDENTITY_DOCUMENT: "National ID / Passport",
};

export default function ScholarshipDrawer({
  scholarship,
  recommendation,
  profile,
  documents = [],
  saved,
  applied,
  onSaveToggle,
  onSubmitApplication,
  onOpenReadiness,
  onClose,
}) {
  const dialogRef = useRef(null);
  const [draftState, setDraftState] = useState({ scholarshipId: null, text: "" });
  const [submitting, setSubmitting] = useState(false);

  const open = Boolean(scholarship);
  const coverLetter =
    scholarship && draftState.scholarshipId === scholarship.id ? draftState.text : "";

  function setCoverLetter(text) {
    setDraftState({ scholarshipId: scholarship?.id ?? null, text });
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      closeDialogWithAnimation(dialog);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event) => {
      event.preventDefault();
      closeDialogWithAnimation(dialog, onClose);
    };
    dialog.addEventListener("cancel", handleCancel);
    const detachOutside = attachBackdropLightDismiss(dialog, () =>
      closeDialogWithAnimation(dialog, onClose)
    );
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      detachOutside();
    };
  }, [onClose]);

  const breakdown = useMemo(
    () =>
      scholarship ? computeMatchBreakdown(profile, scholarship, recommendation) : null,
    [profile, scholarship, recommendation]
  );

  // Client-side preview of backend eligibility checks
  const eligibilityFailures = useMemo(() => {
    if (!scholarship) return [];
    const list = [];
    const completion = Number(profile?.profileCompletion ?? 100);
    if (completion < 100) {
      list.push(`Profile readiness is ${completion}%. Verify your CV and transcript before applying.`);
    }
    if (
      profile?.gpa !== null &&
      profile?.gpa !== undefined &&
      scholarship.minimumGPA !== null &&
      scholarship.minimumGPA !== undefined &&
      Number(profile.gpa) < Number(scholarship.minimumGPA)
    ) {
      list.push(
        `Your GPA (${Number(profile.gpa).toFixed(2)}) is below the minimum (${Number(scholarship.minimumGPA).toFixed(2)}).`
      );
    }
    const days = getDaysRemaining(scholarship.deadline);
    if (days !== null && days < 0) {
      list.push("This scholarship deadline has passed.");
    }
    return list;
  }, [scholarship, profile]);

  const canSubmit = Boolean(scholarship) && !applied && eligibilityFailures.length === 0;

  async function handleOneClickApply(event) {
    event.preventDefault();
    if (!scholarship || submitting || !canSubmit) return;

    setSubmitting(true);
    const ok = await onSubmitApplication(scholarship, coverLetter.trim());
    setSubmitting(false);
    if (ok) {
      closeDialogWithAnimation(dialogRef.current, onClose);
    }
  }

  function handleFillSmartNote() {
    if (!scholarship) return;
    const major = profile?.major || "Computer Science";
    const uni = profile?.university || "my university";
    const gpa = profile?.gpa ? Number(profile.gpa).toFixed(2) : "strong";
    setCoverLetter(
      `I am writing to apply for the ${scholarship.title} offered by ${scholarship.provider}. As a ${major} scholar at ${uni} with a ${gpa} cumulative GPA, my coursework and verified academic record align closely with this fellowship's focus on ${scholarship.fieldOfStudy || major}.`
    );
  }

  const providerName =
    scholarship?.organizer?.organizationName || scholarship?.provider || "Foundation";
  const deadline = scholarship ? getDeadlineBadge(scholarship.deadline) : null;
  const formattedDeadline = scholarship?.deadline
    ? new Date(scholarship.deadline).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Rolling";

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="scholarship-drawer-title"
      className="scholar-slideover"
    >
      {scholarship && (
        <div className="flex h-full flex-col bg-[#F9F8F6] text-[#1C1917] shadow-2xl">
          {/* Top Hero Banner inside Slide-Over */}
          <div className="relative h-48 shrink-0 overflow-hidden">
            <SmartImage
              src={scholarship.imageURL}
              alt={scholarship.title}
              label={providerName}
              zoomOnHover={false}
              className="h-full w-full"
            />

            <div className="absolute inset-x-5 top-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-full border border-white/25 bg-white/95 px-3 py-1 text-xs font-bold text-[#1C1917] shadow-sm backdrop-blur-md">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#064E3B] text-[9px] font-extrabold text-[#D1FAE5]">
                  {getProviderInitials(providerName)}
                </span>
                <span>{providerName}</span>
                {scholarship.organizer?.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSaveToggle(scholarship)}
                  aria-label={saved ? "Remove from Saved Vault" : "Save scholarship"}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition ${
                    saved
                      ? "border-[#D97706]/50 bg-amber-50 text-[#D97706]"
                      : "border-white/30 bg-white/95 text-[#57534E] hover:text-[#064E3B]"
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                </button>

                <button
                  type="button"
                  onClick={() => closeDialogWithAnimation(dialogRef.current, onClose)}
                  aria-label="Close scholarship drawer"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/95 text-[#1C1917] shadow-sm backdrop-blur-md transition hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1C1917] backdrop-blur-md">
                  <MapPin className="h-3 w-3 text-[#047857]" aria-hidden="true" />
                  {scholarship.country || "Global"}
                </span>
                {deadline && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
                      deadline.urgent
                        ? "bg-amber-50/95 text-[#D97706]"
                        : "bg-white/95 text-[#57534E]"
                    }`}
                  >
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {deadline.text} ({formattedDeadline})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {/* Title + Match Ring */}
            <div className="flex items-start justify-between gap-4 rounded-3xl border border-[#E7E5E4] bg-white p-5">
              <div className="min-w-0 flex-1">
                <h1
                  id="scholarship-drawer-title"
                  className="text-lg font-extrabold tracking-tight text-[#1C1917] sm:text-xl"
                >
                  {scholarship.title}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                  {scholarship.description}
                </p>
              </div>

              {breakdown && (
                <RadialGauge
                  value={breakdown.score}
                  size={78}
                  strokeWidth={6.5}
                  trackColor="#D1FAE5"
                  progressColor="#10B981"
                  textColor="#064E3B"
                  sublabel="Match"
                />
              )}
            </div>

            {/* 4 Key Metrics Bento Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3">
                <span className="block text-[10px] font-bold tracking-wider text-[#57534E] uppercase">
                  Award Value
                </span>
                <span className="mt-1 block text-sm font-extrabold text-[#064E3B] tabular-nums">
                  {formatScholarshipFunding(scholarship)}
                </span>
              </div>
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3">
                <span className="block text-[10px] font-bold tracking-wider text-[#57534E] uppercase">
                  Degree
                </span>
                <span className="mt-1 block text-sm font-extrabold text-[#1C1917]">
                  {DEGREE_DISPLAY[scholarship.degreeLevel] || "Any Degree"}
                </span>
              </div>
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3">
                <span className="block text-[10px] font-bold tracking-wider text-[#57534E] uppercase">
                  Min GPA
                </span>
                <span className="mt-1 block text-sm font-extrabold text-[#1C1917] tabular-nums">
                  {scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
                    ? `${Number(scholarship.minimumGPA).toFixed(2)}+`
                    : "No min"}
                </span>
              </div>
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3">
                <span className="block text-[10px] font-bold tracking-wider text-[#57534E] uppercase">
                  Awards
                </span>
                <span className="mt-1 block text-sm font-extrabold text-[#1C1917] tabular-nums">
                  {scholarship.awardsAvailable || "Multiple"} seats
                </span>
              </div>
            </div>

            {/* AI Match Breakdown Bars */}
            {breakdown && (
              <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
                <h2 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#064E3B] uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  AI Match Breakdown
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {breakdown.criteria.map((item) => (
                    <div key={item.key} className="rounded-2xl bg-[#F9F8F6] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 font-bold text-[#1C1917]">
                          {item.matched && (
                            <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                          )}
                          {item.label}
                        </span>
                        <span className="font-extrabold text-[#064E3B] tabular-nums">
                          {item.score}%
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-[#57534E]">{item.detail}</p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5E4]">
                        <div
                          className={`h-full rounded-full ${
                            item.score >= 85 ? "bg-[#10B981]" : "bg-[#D97706]"
                          }`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Eligibility & Benefits */}
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 space-y-4">
              {scholarship.benefits && (
                <div>
                  <h2 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#1C1917] uppercase">
                    <Award className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                    Funding & Benefits
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                    {scholarship.benefits}
                  </p>
                </div>
              )}

              {scholarship.eligibility && (
                <div className="border-t border-[#E7E5E4]/80 pt-3.5">
                  <h2 className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#1C1917] uppercase">
                    <GraduationCap className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                    Eligibility Criteria
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">
                    {scholarship.eligibility}
                  </p>
                </div>
              )}

              {Array.isArray(scholarship.requiredDocuments) &&
                scholarship.requiredDocuments.length > 0 && (
                  <div className="border-t border-[#E7E5E4]/80 pt-3.5">
                    <h2 className="text-xs font-extrabold tracking-wider text-[#1C1917] uppercase">
                      Required Documents
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {scholarship.requiredDocuments.map((doc) => (
                        <span
                          key={doc}
                          className="rounded-full border border-[#E7E5E4] bg-[#F9F8F6] px-2.5 py-1 text-[11px] font-semibold text-[#1C1917]"
                        >
                          {DOC_LABELS[doc] || doc.replaceAll("_", " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {/* Attached Student Credentials (CV & Transcript) */}
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-extrabold tracking-wider text-[#1C1917] uppercase">
                  Attached Profile Credentials
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    closeDialogWithAnimation(dialogRef.current, () => {
                      onClose();
                      onOpenReadiness();
                    })
                  }
                  className="cursor-pointer text-[11px] font-bold text-[#047857] hover:underline"
                >
                  Inspect Vault →
                </button>
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <div
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 ${
                    profile?.isCvValidated
                      ? "border-[#10B981]/35 bg-[#D1FAE5]/35"
                      : "border-[#D97706]/30 bg-amber-50/70"
                  }`}
                >
                  <FileCheck2
                    className={`h-4 w-4 shrink-0 ${
                      profile?.isCvValidated ? "text-[#064E3B]" : "text-[#D97706]"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#1C1917]">
                      {profile?.isCvValidated ? "CV Validated" : "CV Pending"}
                    </p>
                    <p className="truncate text-[10px] text-[#57534E]">
                      {profile?.cvFileName || `${documents.length} vault docs attached`}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-2.5 rounded-2xl border p-3 ${
                    profile?.isTranscriptValidated
                      ? "border-[#10B981]/35 bg-[#D1FAE5]/35"
                      : "border-[#D97706]/30 bg-amber-50/70"
                  }`}
                >
                  <FileSearch
                    className={`h-4 w-4 shrink-0 ${
                      profile?.isTranscriptValidated ? "text-[#064E3B]" : "text-[#D97706]"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#1C1917]">
                      {profile?.isTranscriptValidated
                        ? "Transcript OCR Verified"
                        : "Transcript Pending"}
                    </p>
                    <p className="truncate text-[10px] text-[#57534E]">
                      {profile?.transcriptFileName || "Official academic transcript"}
                    </p>
                  </div>
                </div>
              </div>

              {eligibilityFailures.length > 0 && (
                <div
                  role="alert"
                  className="mt-3 rounded-2xl border border-[#D97706]/40 bg-amber-50 p-3.5 text-xs text-[#92400E]"
                >
                  <p className="flex items-center gap-1.5 font-extrabold">
                    <AlertTriangle className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                    Action required before applying
                  </p>
                  <ul className="mt-1.5 space-y-1 pl-5 list-disc">
                    {eligibilityFailures.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Cover Note / Quick Statement */}
              {!applied && (
                <form id="drawer-apply-form" onSubmit={handleOneClickApply} className="mt-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="drawer-cover-letter"
                      className="text-[11px] font-bold tracking-wider text-[#57534E] uppercase"
                    >
                      Statement / Cover Note (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={handleFillSmartNote}
                      className="cursor-pointer rounded-full bg-[#D1FAE5]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#064E3B] transition hover:bg-[#D1FAE5]"
                    >
                      ✨ Draft from Profile
                    </button>
                  </div>
                  <textarea
                    id="drawer-cover-letter"
                    rows={3}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Add a brief motivation statement or leave blank to submit with your verified CV & transcript..."
                    className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2.5 text-xs text-[#1C1917] placeholder:text-[#57534E]/60 focus:border-[#047857] focus:bg-white focus:outline-none"
                  />
                </form>
              )}
            </div>
          </div>

          {/* Sticky Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E5E4] bg-white px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2">
              {scholarship.applicationURL && (
                <a
                  href={scholarship.applicationURL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-bold text-[#57534E] transition hover:bg-white hover:text-[#1C1917]"
                >
                  Official Portal
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            {applied ? (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#10B981]/40 bg-[#D1FAE5] px-5 py-2.5 text-xs font-extrabold text-[#064E3B]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Application Submitted
              </div>
            ) : (
              <button
                type="submit"
                form="drawer-apply-form"
                disabled={submitting || !canSubmit}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#064E3B] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
                {submitting ? "Submitting..." : "Submit Application in 1 Click"}
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
