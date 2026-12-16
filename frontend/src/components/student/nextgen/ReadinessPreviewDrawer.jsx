import { useEffect, useRef } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  GraduationCap,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import RadialGauge from "./RadialGauge";
import { attachBackdropLightDismiss, closeDialogWithAnimation } from "./dialogUtils";
import { DEGREE_DISPLAY } from "./mockStudentData";

export default function ReadinessPreviewDrawer({
  open,
  focusSection = "overview",
  profile,
  documents = [],
  onClose,
  onManageDocs,
}) {
  const dialogRef = useRef(null);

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

  const completion = Math.max(0, Math.min(100, Number(profile?.profileCompletion ?? 100)));
  const cvVerified = Boolean(profile?.isCvValidated);
  const transcriptVerified = Boolean(profile?.isTranscriptValidated);
  const gpaValue =
    profile?.gpa !== null && profile?.gpa !== undefined ? Number(profile.gpa).toFixed(2) : "—";

  const checklist = [
    { label: "Degree Level", ok: Boolean(profile?.degreeLevel), value: DEGREE_DISPLAY[profile?.degreeLevel] || "Not set" },
    { label: "Field / Major", ok: Boolean(profile?.fieldOfStudy || profile?.major), value: profile?.fieldOfStudy || profile?.major || "Not set" },
    { label: "Cumulative GPA", ok: profile?.gpa !== null && profile?.gpa !== undefined, value: gpaValue },
    { label: "Graduation Year", ok: Boolean(profile?.graduationYear), value: profile?.graduationYear || "Not set" },
    {
      label: "Target Countries",
      ok: Array.isArray(profile?.preferredCountries) ? profile.preferredCountries.length > 0 : Boolean(profile?.country),
      value: Array.isArray(profile?.preferredCountries) && profile.preferredCountries.length
        ? profile.preferredCountries.join(", ")
        : profile?.country || "Not set",
    },
    { label: "CV Validation", ok: cvVerified, value: cvVerified ? "Validated" : "Pending" },
    { label: "Transcript OCR", ok: transcriptVerified, value: transcriptVerified ? "Verified" : "Pending" },
  ];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="readiness-drawer-title"
      className="scholar-slideover"
    >
      <div className="flex h-full flex-col bg-[#F9F8F6] text-[#1C1917] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#D1FAE5] text-[#064E3B]">
              <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#047857] uppercase">
                Verification Inspector
              </p>
              <h1 id="readiness-drawer-title" className="text-base font-extrabold text-[#1C1917]">
                Profile & Document Readiness
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => closeDialogWithAnimation(dialogRef.current, onClose)}
            aria-label="Close readiness preview"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] transition hover:bg-white hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Overall Score Card */}
          <div className="flex items-center gap-5 rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-2xs">
            <RadialGauge
              value={completion}
              size={88}
              strokeWidth={7}
              trackColor="#E7E5E4"
              progressColor={completion >= 100 ? "#10B981" : "#D97706"}
              sublabel="Ready"
            />
            <div>
              <h2 className="text-sm font-extrabold text-[#1C1917]">
                {completion >= 100
                  ? "All eligibility gates passed"
                  : `${completion}% of application gates complete`}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                Express + Prisma eligibility checks validate these 7 signals automatically before each scholarship submission.
              </p>
            </div>
          </div>

          {/* CV Validation Detail */}
          <div
            className={`rounded-3xl border bg-white p-5 transition ${
              focusSection === "cv" ? "border-[#047857] ring-2 ring-[#D1FAE5]" : "border-[#E7E5E4]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#064E3B] text-[#D1FAE5]">
                  <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#1C1917]">CV / Academic Resume</h3>
                  <p className="text-xs text-[#57534E]">
                    {profile?.cvFileName || "No CV uploaded yet"}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  cvVerified
                    ? "bg-[#D1FAE5] text-[#064E3B]"
                    : "bg-amber-50 text-[#D97706]"
                }`}
              >
                {cvVerified ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Validated
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Pending
                  </>
                )}
              </span>
            </div>
            <p className="mt-3 rounded-2xl bg-[#F9F8F6] p-3 text-xs leading-relaxed text-[#57534E]">
              {profile?.cvValidationNotes ||
                (cvVerified
                  ? "Curriculum Vitae parsed successfully. Academic background and GPA signals verified."
                  : "Upload a PDF CV in Profile & Docs to run automatic academic validation.")}
            </p>
          </div>

          {/* Transcript OCR Detail */}
          <div
            className={`rounded-3xl border bg-white p-5 transition ${
              focusSection === "transcript"
                ? "border-[#047857] ring-2 ring-[#D1FAE5]"
                : "border-[#E7E5E4]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#064E3B] text-[#D1FAE5]">
                  <FileSearch className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#1C1917]">
                    Official Academic Transcript
                  </h3>
                  <p className="text-xs text-[#57534E]">
                    {profile?.transcriptFileName || "No transcript uploaded yet"}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  transcriptVerified
                    ? "bg-[#D1FAE5] text-[#064E3B]"
                    : "bg-amber-50 text-[#D97706]"
                }`}
              >
                {transcriptVerified ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    OCR Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    Pending
                  </>
                )}
              </span>
            </div>
            <p className="mt-3 rounded-2xl bg-[#F9F8F6] p-3 text-xs leading-relaxed text-[#57534E]">
              {profile?.transcriptValidationNotes ||
                (transcriptVerified
                  ? `OCR scan verified cumulative GPA (${gpaValue}) and institutional seal.`
                  : "Upload your official transcript (PDF or high-res scan) for automated OCR GPA verification.")}
            </p>
          </div>

          {/* 7-Point Readiness Checklist */}
          <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
            <h3 className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#57534E] uppercase">
              <GraduationCap className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              7-Point Eligibility Matrix ({documents.length} Vault Files)
            </h3>
            <dl className="mt-3 divide-y divide-[#E7E5E4]/70">
              {checklist.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <dt className="flex items-center gap-2 font-semibold text-[#57534E]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        item.ok ? "bg-[#10B981]" : "bg-[#D97706]"
                      }`}
                    />
                    {item.label}
                  </dt>
                  <dd className="max-w-[55%] truncate font-bold text-[#1C1917]">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E7E5E4] bg-white px-6 py-4">
          <button
            type="button"
            onClick={() => closeDialogWithAnimation(dialogRef.current, onClose)}
            className="cursor-pointer rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-bold text-[#57534E] transition hover:bg-white hover:text-[#1C1917]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() =>
              closeDialogWithAnimation(dialogRef.current, () => {
                onClose();
                onManageDocs();
              })
            }
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#064E3B] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#047857]"
          >
            <Upload className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
            Update Profile & Documents
          </button>
        </div>
      </div>
    </dialog>
  );
}
