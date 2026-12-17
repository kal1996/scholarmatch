import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Upload,
  XCircle,
} from "lucide-react";
import api from "../../../api";
import { COUNTRIES, EDUCATION_LEVELS } from "../dashboard/constants";

const REQUIRED_PROFILE_FIELDS = [
  ["degreeLevel", "Degree level"],
  ["fieldOfStudy", "Field of study"],
  ["gpa", "GPA"],
  ["graduationYear", "Graduation year"],
  ["preferredCountries", "Preferred country"],
];

function isFilled(value) {
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined && String(value).trim() !== "";
}

function getReadiness(form, profile, selectedCv, selectedTranscript) {
  const completedFields = REQUIRED_PROFILE_FIELDS.filter(([key]) => {
    if (key === "gpa") {
      return form.gpa !== "" && Number.isFinite(Number(form.gpa)) &&
        Number(form.gpa) >= 0 && Number(form.gpa) <= 4;
    }
    if (key === "graduationYear") {
      return Number.isInteger(Number(form.graduationYear)) &&
        Number(form.graduationYear) >= 1900 &&
        Number(form.graduationYear) <= 2150;
    }
    return isFilled(form[key]);
  }).length;
  const cvReady = !selectedCv && profile?.isCvValidated === true;
  const transcriptReady = !selectedTranscript && profile?.isTranscriptValidated === true;
  return Math.round(((completedFields + Number(cvReady) + Number(transcriptReady)) / 7) * 100);
}

function VerificationBadge({ kind, children }) {
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    error: "border-rose-200 bg-rose-50 text-rose-800",
    pending: "border-slate-200 bg-slate-50 text-slate-600",
    scanning: "border-sky-200 bg-sky-50 text-sky-800",
  };
  const Icon = {
    success: CheckCircle2,
    warning: AlertTriangle,
    error: XCircle,
    pending: Clock3,
    scanning: Clock3,
  }[kind];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${styles[kind]}`}>
      <Icon className={`h-3.5 w-3.5 ${kind === "scanning" ? "animate-spin" : ""}`} />
      {children}
    </span>
  );
}

function DocumentUploadCard({
  title,
  description,
  accept,
  file,
  currentFileName,
  onSelect,
  status,
  hint,
  previewUrl,
  inputId,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <FileText className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
        </div>
      </div>

      <div className="mt-4 flex min-h-24 items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Selected transcript preview"
            className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
            <FileText className="h-6 w-6" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">
            {file?.name || currentFileName || "No file uploaded"}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB selected` : "Maximum file size: 5 MB"}
          </p>
        </div>
      </div>

      <label
        htmlFor={inputId}
        className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50"
      >
        <Upload className="h-4 w-4" />
        {file || currentFileName ? "Choose another file" : "Choose file"}
      </label>
      <input
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => onSelect(event.target.files?.[0] || null)}
      />
      {hint && <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{hint}</p>}
      <div className="mt-3">{status}</div>
    </section>
  );
}

export default function StudentProfileVerificationView({
  profile,
  onProfileUpdated,
  addToast,
}) {
  const [form, setForm] = useState({
    degreeLevel: profile?.degreeLevel || "",
    fieldOfStudy: profile?.fieldOfStudy || profile?.major || "",
    gpa: profile?.gpa ?? "",
    graduationYear: profile?.graduationYear || "",
    preferredCountries: profile?.preferredCountries || [],
  });
  const [cvFile, setCvFile] = useState(null);
  const [transcriptFile, setTranscriptFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [verification, setVerification] = useState(null);
  const [formError, setFormError] = useState("");
  const [transcriptPreview, setTranscriptPreview] = useState(null);

  useEffect(() => {
    setForm({
      degreeLevel: profile?.degreeLevel || "",
      fieldOfStudy: profile?.fieldOfStudy || profile?.major || "",
      gpa: profile?.gpa ?? "",
      graduationYear: profile?.graduationYear || "",
      preferredCountries: profile?.preferredCountries || [],
    });
  }, [profile]);

  useEffect(() => {
    if (!transcriptFile || !transcriptFile.type.startsWith("image/")) {
      setTranscriptPreview(null);
      return undefined;
    }
    const previewUrl = URL.createObjectURL(transcriptFile);
    setTranscriptPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [transcriptFile]);

  const completion = getReadiness(form, profile, cvFile, transcriptFile);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleCountriesChange(event) {
    const countries = Array.from(event.target.selectedOptions, (option) => option.value);
    setForm((current) => ({ ...current, preferredCountries: countries }));
  }

  function handleFileChange(file, kind) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Each document must be 5 MB or smaller.");
      return;
    }
    setFormError("");
    if (kind === "cv") setCvFile(file);
    else setTranscriptFile(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    setVerification(null);

    const payload = new FormData();
    payload.append("degreeLevel", form.degreeLevel);
    payload.append("fieldOfStudy", form.fieldOfStudy.trim());
    payload.append("gpa", form.gpa);
    payload.append("graduationYear", form.graduationYear);
    payload.append("preferredCountries", JSON.stringify(form.preferredCountries));
    if (cvFile) payload.append("cv", cvFile);
    if (transcriptFile) payload.append("transcript", transcriptFile);

    try {
      const response = await api.post("/student/profile-and-docs", payload);
      if (onProfileUpdated) onProfileUpdated(response.data?.profile);
      setVerification(response.data?.verification || null);
      setCvFile(null);
      setTranscriptFile(null);
      addToast?.("Profile and documents saved.", { type: "success" });
    } catch (error) {
      const message = error.response?.data?.message || "Unable to save profile and documents.";
      setFormError(message);
      addToast?.(message, { type: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  const cvValidated = verification?.cv?.isValidated ?? profile?.isCvValidated;
  const cvStatus = submitting && cvFile
    ? <VerificationBadge kind="scanning">Scanning CV for contact details and resume sections...</VerificationBadge>
    : cvFile
        ? <VerificationBadge kind="pending">Selected - verification runs when submitted</VerificationBadge>
        : cvValidated
          ? <VerificationBadge kind="success">CV verified</VerificationBadge>
          : profile?.cvUrl
            ? <VerificationBadge kind="error">CV validation failed - upload an updated CV</VerificationBadge>
            : <VerificationBadge kind="pending">CV / Resume required</VerificationBadge>;

  const transcriptIsValid = transcriptFile
    ? false
    : verification?.transcript?.isValidated ?? profile?.isTranscriptValidated;
  const gpaMatched = transcriptFile
    ? false
    : verification?.transcript?.gpaMatched ?? profile?.gpaMatchedInTranscript;
  const gpaChanged = profile?.gpa !== null &&
    profile?.gpa !== undefined &&
    form.gpa !== "" &&
    Number(form.gpa) !== Number(profile.gpa);
  const transcriptBeingRechecked = Boolean(transcriptFile || (gpaChanged && profile?.transcriptStorageKey));
  const transcriptStatus = submitting && transcriptBeingRechecked
    ? <VerificationBadge kind="scanning">Scanning &amp; Running OCR Verification...</VerificationBadge>
    : transcriptFile
      ? <VerificationBadge kind="pending">Selected - OCR runs when submitted</VerificationBadge>
    : transcriptIsValid && gpaMatched
      ? <VerificationBadge kind="success">Verified &amp; GPA Matched</VerificationBadge>
      : transcriptIsValid
        ? <VerificationBadge kind="warning">Uploaded - GPA Mismatch Flagged for Provider</VerificationBadge>
        : transcriptFile || profile?.transcriptUrl
          ? <VerificationBadge kind="error">Blurry/Unreadable Document - Please upload a clearer scan/photo</VerificationBadge>
          : <VerificationBadge kind="pending">Academic transcript required</VerificationBadge>;

  const checklist = [
    ...REQUIRED_PROFILE_FIELDS.map(([key, label]) => ({
      label,
      done: key === "gpa"
        ? form.gpa !== "" && Number.isFinite(Number(form.gpa)) && Number(form.gpa) >= 0 && Number(form.gpa) <= 4
        : key === "graduationYear"
          ? Number.isInteger(Number(form.graduationYear)) &&
            Number(form.graduationYear) >= 1900 &&
            Number(form.graduationYear) <= 2150
          : isFilled(form[key]),
    })),
    { label: "Validated CV / Resume", done: !cvFile && profile?.isCvValidated === true },
    { label: "Readable academic transcript", done: !transcriptFile && profile?.isTranscriptValidated === true },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fade-in">
      <header className="overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 p-6 text-slate-900 shadow-soft sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-700">
              <GraduationCap className="h-4 w-4" /> Student Profile &amp; Verification
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              {completion === 100 ? "100% Ready to Apply" : `${completion}% Ready to Apply`}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
              Complete your academic profile and submit a CV and transcript. Transcript scans and photos are checked with OCR.
            </p>
          </div>
          <div className="w-full shrink-0 sm:w-56">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Profile readiness</span><span>{completion}%</span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full bg-white/20"
              role="progressbar"
              aria-label="Profile readiness"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-2 text-right text-[11px] text-slate-500">
              {completion === 100 ? "All requirements complete" : `${checklist.filter((item) => !item.done).length} item(s) remaining`}
            </p>
          </div>
        </div>
      </header>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-base font-bold text-slate-900">Readiness checklist</h3>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-xs">
              {item.done
                ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                : <Clock3 className="h-4 w-4 shrink-0 text-amber-500" />}
              <span className={item.done ? "text-slate-600" : "font-semibold text-slate-800"}>{item.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-base font-bold text-slate-900">Academic details</h3>
          <p className="mt-1 text-xs text-slate-500">These details are used to verify eligibility and match scholarships.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="verification-degree">Degree level *</label>
              <select id="verification-degree" name="degreeLevel" value={form.degreeLevel} onChange={updateField} required className="input">
                <option value="">Select degree level</option>
                {EDUCATION_LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="verification-field">Field of study *</label>
              <input id="verification-field" name="fieldOfStudy" value={form.fieldOfStudy} onChange={updateField} required className="input" placeholder="e.g. Computer Science" />
            </div>
            <div>
              <label className="label" htmlFor="verification-gpa">GPA (0.0-4.0) *</label>
              <input id="verification-gpa" name="gpa" type="number" step="0.01" min="0" max="4" value={form.gpa} onChange={updateField} required className="input" placeholder="e.g. 3.75" />
            </div>
            <div>
              <label className="label" htmlFor="verification-graduation">Graduation year *</label>
              <input id="verification-graduation" name="graduationYear" type="number" min="1900" max="2150" value={form.graduationYear} onChange={updateField} required className="input" placeholder="e.g. 2027" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="verification-countries">Preferred countries *</label>
              <select
                id="verification-countries"
                multiple
                value={form.preferredCountries}
                onChange={handleCountriesChange}
                required
                className="input min-h-28"
              >
                <option value="Worldwide / Any Destination">Worldwide / Any Destination</option>
                {COUNTRIES.map((country) => <option key={country} value={country}>{country}</option>)}
              </select>
              <p className="mt-1 text-[11px] text-slate-500">Select one or more countries. Use Ctrl (Windows) or Command (Mac) for multiple selections.</p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Document vault</h3>
            <p className="mt-1 text-xs text-slate-500">PDF and DOCX CVs; transcripts can be PDFs or clear photos. Maximum 5 MB each.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <DocumentUploadCard
              inputId="student-cv-upload"
              title="Curriculum Vitae (CV / Resume)"
              description="Upload your current CV with contact details, education, skills, and experience."
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              file={cvFile}
              currentFileName={profile?.cvFileName}
              onSelect={(file) => handleFileChange(file, "cv")}
              status={cvStatus}
            />
            <DocumentUploadCard
              inputId="student-transcript-upload"
              title="Academic Transcript / Student Copy"
              description="Upload a transcript of your academic grades for OCR and GPA cross-checking."
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              file={transcriptFile}
              currentFileName={profile?.transcriptFileName}
              onSelect={(file) => handleFileChange(file, "transcript")}
              status={transcriptStatus}
              previewUrl={transcriptPreview}
              hint="Upload a scanned PDF or a clear photo of your official transcript."
            />
          </div>
        </section>

        {formError && (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
            {formError}
          </p>
        )}
        {verification?.transcript?.message && (
          <p role="status" className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            {verification.transcript.message}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-slate-500">Save profile changes and submit selected documents for automated verification.</p>
          <button type="submit" disabled={submitting} className="btn-primary px-6 py-3 disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? "Scanning documents..." : "Save Profile & Verify Documents"}
          </button>
        </div>
      </form>
    </div>
  );
}
