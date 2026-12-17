import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  GraduationCap,
  ImagePlus,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import SmartImage from "../../student/nextgen/SmartImage";
import { attachBackdropLightDismiss, closeDialogWithAnimation } from "../../student/nextgen/dialogUtils";
import {
  DEGREE_DISPLAY,
  formatScholarshipFunding,
  getDeadlineBadge,
  getProviderInitials,
} from "../../student/nextgen/mockStudentData";
import api from "../../../api";
import {
  CURRENCY_OPTIONS,
  FIELD_SUGGESTIONS,
  SCHOLARSHIP_ELIGIBLE_COUNTRIES,
  readApiError,
} from "../providerConstants";
import { BANNER_PRESETS, REQUIRED_DOCUMENT_OPTIONS } from "./mockProviderData";

const FUNDING_CHOICES = [
  { value: "FULL_TUITION", label: "Full Tuition" },
  { value: "STIPEND_INCLUDED", label: "Stipend Included" },
  { value: "PARTIAL", label: "Partial" },
];

const DEGREE_CHOICES = [
  { value: "BACHELOR", label: "BSc / Bachelor's" },
  { value: "MASTER", label: "MSc / Master's" },
  { value: "PHD", label: "PhD / Doctorate" },
  { value: "DIPLOMA", label: "Diploma" },
];

function buildInitialForm(scholarship, defaultProviderName, defaultCountry) {
  const defaultDeadline = new Date();
  defaultDeadline.setDate(defaultDeadline.getDate() + 45);
  const fallbackDeadline = defaultDeadline.toISOString().split("T")[0];

  if (!scholarship) {
    return {
      title: "",
      description: "",
      provider: defaultProviderName || "University of Gondar",
      country: defaultCountry || "Ethiopia",
      degreeLevel: "MASTER",
      fundingType: "FULL_TUITION",
      fundingAmount: "24000",
      currency: "USD",
      deadline: fallbackDeadline,
      imageURL: BANNER_PRESETS[0].url,
      minimumGPA: 3.5,
      fieldOfStudy: ["Computer Science", "Software Engineering"],
      requiredDocuments: ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE", "PERSONAL_STATEMENT"],
      eligibility: "",
      benefits: "",
      isActive: true,
    };
  }

  let formattedDeadline = fallbackDeadline;
  if (scholarship.deadline) {
    try {
      formattedDeadline = new Date(scholarship.deadline).toISOString().split("T")[0];
    } catch {
      formattedDeadline = fallbackDeadline;
    }
  }

  const parsedFields = Array.isArray(scholarship.fieldOfStudy)
    ? scholarship.fieldOfStudy
    : String(scholarship.fieldOfStudy || "")
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean);

  return {
    title: scholarship.title || "",
    description: scholarship.description || "",
    provider: scholarship.provider || defaultProviderName || "University of Gondar",
    country: scholarship.country || defaultCountry || "Ethiopia",
    degreeLevel: scholarship.degreeLevel || "MASTER",
    fundingType: scholarship.fundingType || "FULL_TUITION",
    fundingAmount:
      scholarship.fundingAmount !== null && scholarship.fundingAmount !== undefined
        ? String(scholarship.fundingAmount)
        : "",
    currency: scholarship.currency || "USD",
    deadline: formattedDeadline,
    imageURL: scholarship.imageURL || BANNER_PRESETS[0].url,
    minimumGPA:
      scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
        ? Number(scholarship.minimumGPA)
        : 3.5,
    fieldOfStudy: parsedFields.length > 0 ? parsedFields : ["Computer Science"],
    requiredDocuments: Array.isArray(scholarship.requiredDocuments) && scholarship.requiredDocuments.length
      ? scholarship.requiredDocuments
      : ["ACADEMIC_TRANSCRIPT", "CURRICULUM_VITAE"],
    eligibility: scholarship.eligibility || "",
    benefits: scholarship.benefits || "",
    isActive: scholarship.isActive !== undefined ? Boolean(scholarship.isActive) : true,
  };
}

export default function ScholarshipWizardDrawer({
  isOpen,
  scholarship,
  profile,
  demoMode,
  onClose,
  onSuccess,
}) {
  const dialogRef = useRef(null);
  const stepHeadingRef = useRef(null);
  const fileInputRef = useRef(null);

  const defaultProviderName =
    profile?.organizationName || profile?.orgName || "University of Gondar";
  const isEditing = Boolean(scholarship?.id);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() =>
    buildInitialForm(scholarship, defaultProviderName, profile?.country)
  );
  const [customTag, setCustomTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      closeDialogWithAnimation(dialog);
    }
  }, [isOpen]);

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

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  }

  function handleBannerFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a PNG, JPG, or WebP cover image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Cover image must be 4 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("imageURL", reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function toggleFieldTag(tag) {
    setForm((prev) => {
      const exists = prev.fieldOfStudy.includes(tag);
      return {
        ...prev,
        fieldOfStudy: exists
          ? prev.fieldOfStudy.filter((item) => item !== tag)
          : [...prev.fieldOfStudy, tag],
      };
    });
  }

  function handleAddCustomTag() {
    const trimmed = customTag.trim();
    if (!trimmed) return;
    if (!form.fieldOfStudy.includes(trimmed)) {
      updateField("fieldOfStudy", [...form.fieldOfStudy, trimmed]);
    }
    setCustomTag("");
  }

  function toggleRequiredDoc(docId) {
    setForm((prev) => {
      const exists = prev.requiredDocuments.includes(docId);
      return {
        ...prev,
        requiredDocuments: exists
          ? prev.requiredDocuments.filter((id) => id !== docId)
          : [...prev.requiredDocuments, docId],
      };
    });
  }

  function goToStep(nextStep) {
    if (nextStep === 2) {
      if (!form.title.trim()) {
        setError("Enter a scholarship program title before continuing.");
        return;
      }
      if (!form.deadline) {
        setError("Select an application deadline.");
        return;
      }
    }
    setError("");
    setStep(nextStep);
    requestAnimationFrame(() => stepHeadingRef.current?.focus());
  }

  async function handlePublish(event) {
    event.preventDefault();
    if (saving) return;

    if (!form.title.trim()) {
      setError("Scholarship title is required.");
      setStep(1);
      return;
    }

    const descriptionText =
      form.description.trim() ||
      `${form.title.trim()} offered by ${form.provider || defaultProviderName} for ${DEGREE_DISPLAY[form.degreeLevel] || "qualified"} scholars in ${form.fieldOfStudy.join(", ") || "eligible fields"}.`;

    const payload = {
      title: form.title.trim(),
      description: descriptionText,
      provider: form.provider.trim() || defaultProviderName,
      country: form.country === "Global (Any Country)" ? "Global" : form.country,
      degreeLevel: form.degreeLevel,
      fieldOfStudy: form.fieldOfStudy.join(", "),
      minimumGPA: Number(form.minimumGPA),
      fundingAmount: form.fundingAmount ? Number(form.fundingAmount) : null,
      fundingType: form.fundingType,
      currency: form.currency || "USD",
      deadline: form.deadline,
      eligibility:
        form.eligibility.trim() ||
        `Minimum ${Number(form.minimumGPA).toFixed(2)} GPA in ${form.fieldOfStudy.join(", ") || "target disciplines"}.`,
      benefits: form.benefits.trim() || null,
      requiredDocuments: form.requiredDocuments,
      imageURL: form.imageURL || null,
      isActive: form.isActive,
    };

    setSaving(true);
    setError("");

    if (demoMode) {
      const savedMock = {
        ...scholarship,
        ...payload,
        id: scholarship?.id || Date.now(),
        organizer: {
          id: profile?.id || 1,
          organizationName: defaultProviderName,
          verificationStatus: "VERIFIED",
        },
      };
      setSaving(false);
      closeDialogWithAnimation(dialogRef.current, () => {
        onSuccess(savedMock);
        onClose();
      });
      return;
    }

    try {
      const res = isEditing
        ? await api.put(`/organizer/scholarships/${scholarship.id}`, payload)
        : await api.post("/organizer/scholarships", payload);

      const saved = res.data?.scholarship || { ...payload, id: scholarship?.id || Date.now() };
      closeDialogWithAnimation(dialogRef.current, () => {
        onSuccess(saved);
        onClose();
      });
    } catch (err) {
      setError(readApiError(err, "Could not publish scholarship."));
    } finally {
      setSaving(false);
    }
  }

  const previewDeadline = getDeadlineBadge(form.deadline);
  const previewFunding = formatScholarshipFunding({
    fundingAmount: form.fundingAmount,
    currency: form.currency,
    fundingType: form.fundingType,
  });

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="wizard-dialog-title"
      className="scholar-slideover"
      style={{ width: "min(62rem, 100dvw)" }}
    >
      <div className="flex h-full flex-col bg-[#F9F8F6] text-[#1C1917] shadow-2xl">
        {/* Top Header + Accessible 2-Step Progress Nav */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5E4] bg-white px-6 py-4">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#047857] uppercase">
              {isEditing ? "Edit Scholarship Listing" : "Post New Scholarship"}
            </span>
            <h1 id="wizard-dialog-title" className="text-lg font-extrabold text-[#1C1917]">
              {step === 1 ? "Step 1: Program & Visuals" : "Step 2: AI Matching Criteria"}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <nav aria-label="Scholarship creation steps">
              <ol className="flex items-center gap-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    aria-current={step === 1 ? "step" : undefined}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-bold transition ${
                      step === 1
                        ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                        : "bg-[#D1FAE5] text-[#047857]"
                    }`}
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-[10px]">
                      {step > 1 ? <Check className="h-3 w-3" /> : "1"}
                    </span>
                    Program & Visuals
                  </button>
                </li>
                <li aria-hidden="true" className="h-px w-4 bg-[#E7E5E4]" />
                <li>
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    aria-current={step === 2 ? "step" : undefined}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-bold transition ${
                      step === 2
                        ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                        : "border border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E]"
                    }`}
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-[10px]">
                      2
                    </span>
                    AI Matching Criteria
                  </button>
                </li>
              </ol>
            </nav>

            <button
              type="button"
              onClick={() => closeDialogWithAnimation(dialogRef.current, onClose)}
              aria-label="Close scholarship wizard"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] transition hover:bg-white hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Wizard Content */}
        <form id="scholarship-wizard-form" onSubmit={handlePublish} className="flex-1 overflow-y-auto p-6">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-2xl border border-[#BE123C]/25 bg-[#FFE4E6] px-4 py-3 text-xs font-bold text-[#BE123C]"
            >
              {error}
            </div>
          )}

          {step === 1 ? (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left 7 Cols: Program & Banner Inputs */}
              <div className="space-y-4 rounded-3xl border border-[#E7E5E4] bg-white p-5 lg:col-span-7">
                <h2
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-sm font-extrabold text-[#1C1917] focus:outline-none"
                >
                  Program Details & Cover Banner
                </h2>

                <div>
                  <label htmlFor="wiz-title" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Scholarship Title <span aria-hidden="true" className="text-[#BE123C]">*</span>
                  </label>
                  <input
                    id="wiz-title"
                    name="title"
                    type="text"
                    required
                    enterKeyHint="next"
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="e.g., MSc in Computer Science Excellence Grant"
                    className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-sm font-medium text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Cover Banner Image Upload + Presets */}
                <div className="space-y-2.5 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6]/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="wiz-banner-url" className="text-xs font-bold text-[#1C1917]">
                      Cover Banner Image
                    </label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-3 py-1 text-[11px] font-bold text-white shadow-md shadow-sky-200/60 transition hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                      Upload Image
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBannerFileChange}
                      className="sr-only"
                      aria-label="Upload cover banner image"
                    />
                  </div>

                  <input
                    id="wiz-banner-url"
                    name="imageURL"
                    type="url"
                    value={form.imageURL.startsWith("data:") ? "" : form.imageURL}
                    onChange={(e) => updateField("imageURL", e.target.value)}
                    placeholder="Paste image URL or upload a banner above..."
                    className="w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#047857] focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[#57534E] uppercase">Presets:</span>
                    {BANNER_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateField("imageURL", preset.url)}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                          form.imageURL === preset.url
                            ? "bg-[#047857] text-white"
                            : "border border-[#E7E5E4] bg-white text-[#57534E] hover:text-[#1C1917]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="wiz-country" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                      Host Country
                    </label>
                    <select
                      id="wiz-country"
                      name="country"
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-bold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
                    >
                      {SCHOLARSHIP_ELIGIBLE_COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="wiz-deadline" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                      Deadline <span aria-hidden="true" className="text-[#BE123C]">*</span>
                    </label>
                    <input
                      id="wiz-deadline"
                      name="deadline"
                      type="date"
                      required
                      value={form.deadline}
                      onChange={(e) => updateField("deadline", e.target.value)}
                      className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2.5 text-xs font-bold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Degree Level Radio Chips */}
                <fieldset>
                  <legend className="mb-2 text-xs font-bold text-[#1C1917]">Degree Level</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {DEGREE_CHOICES.map((deg) => {
                      const selected = form.degreeLevel === deg.value;
                      return (
                        <label
                          key={deg.value}
                          className={`flex cursor-pointer items-center justify-center rounded-2xl border px-3 py-2 text-center text-xs font-bold transition ${
                            selected
                              ? "border-[#047857] bg-[#D1FAE5]/70 text-[#064E3B]"
                              : "border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] hover:bg-white"
                          }`}
                        >
                          <input
                            type="radio"
                            name="degreeLevel"
                            value={deg.value}
                            checked={selected}
                            onChange={(e) => updateField("degreeLevel", e.target.value)}
                            className="sr-only"
                          />
                          {deg.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Funding Type + Amount */}
                <fieldset>
                  <legend className="mb-2 text-xs font-bold text-[#1C1917]">Funding Type & Award</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {FUNDING_CHOICES.map((ft) => {
                      const selected = form.fundingType === ft.value;
                      return (
                        <label
                          key={ft.value}
                          className={`flex cursor-pointer items-center justify-center rounded-2xl border px-3 py-2 text-center text-xs font-bold transition ${
                            selected
                              ? "border-[#047857] bg-[#047857] text-white"
                              : "border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] hover:bg-white"
                          }`}
                        >
                          <input
                            type="radio"
                            name="fundingType"
                            value={ft.value}
                            checked={selected}
                            onChange={(e) => updateField("fundingType", e.target.value)}
                            className="sr-only"
                          />
                          {ft.label}
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="wiz-amount" className="mb-1 block text-[11px] font-bold text-[#57534E]">
                        Award Value
                      </label>
                      <input
                        id="wiz-amount"
                        name="fundingAmount"
                        type="text"
                        inputMode="numeric"
                        value={form.fundingAmount}
                        onChange={(e) => updateField("fundingAmount", e.target.value.replace(/[^0-9.]/g, ""))}
                        placeholder="24000"
                        className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2 text-xs font-bold text-[#1C1917] tabular-nums focus:border-[#047857] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="wiz-currency" className="mb-1 block text-[11px] font-bold text-[#57534E]">
                        Currency
                      </label>
                      <select
                        id="wiz-currency"
                        name="currency"
                        value={form.currency}
                        onChange={(e) => updateField("currency", e.target.value)}
                        className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2 text-xs font-bold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
                      >
                        {CURRENCY_OPTIONS.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </fieldset>
              </div>

              {/* Right 5 Cols: Live Student Card Preview */}
              <div className="space-y-3 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-[#047857] uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                    Live Student Portal Preview
                  </span>
                  <span className="text-[11px] font-medium text-[#57534E]">Real-time</span>
                </div>

                <div className="overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white shadow-[0_12px_32px_-12px_rgba(28,25,23,0.12)]">
                  <div className="relative h-44 w-full overflow-hidden">
                    <SmartImage
                      src={form.imageURL}
                      alt={form.title || "Scholarship preview"}
                      label={form.provider || defaultProviderName}
                      zoomOnHover={false}
                      className="h-full w-full"
                    />

                    <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1C1917]">
                        <MapPin className="h-3 w-3 text-[#047857]" aria-hidden="true" />
                        {form.country === "Global (Any Country)" ? "Global" : form.country || "Ethiopia"}
                      </span>
                      <span className="rounded-full bg-[#064E3B]/90 px-2.5 py-1 text-[10px] font-extrabold text-[#D1FAE5]">
                        {FUNDING_CHOICES.find((f) => f.value === form.fundingType)?.label}
                      </span>
                    </div>

                    <div className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-2 rounded-2xl bg-white/95 px-2.5 py-1.5 shadow-xs">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#064E3B] text-[10px] font-extrabold text-[#D1FAE5]">
                        {getProviderInitials(form.provider || defaultProviderName)}
                      </span>
                      <span className="truncate text-xs font-bold text-[#1C1917]">
                        {form.provider || defaultProviderName}
                      </span>
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#10B981]" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#064E3B]">
                        <Sparkles className="h-3 w-3 text-[#047857]" aria-hidden="true" />
                        96% Match
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          previewDeadline.urgent
                            ? "bg-[#FEF3C7] text-[#D97706]"
                            : "bg-[#F9F8F6] text-[#57534E]"
                        }`}
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {previewDeadline.text}
                      </span>
                    </div>

                    <h3 className="mt-3 line-clamp-2 text-base font-extrabold text-[#1C1917]">
                      {form.title.trim() || "MSc in Computer Science Excellence Grant"}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#57534E]">
                      {form.description.trim() ||
                        "Add a compelling summary on Step 2 to highlight tuition benefits and research opportunities."}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-xl bg-[#F9F8F6] px-2.5 py-1 text-[11px] font-semibold text-[#1C1917]">
                        <GraduationCap className="h-3 w-3 text-[#047857]" aria-hidden="true" />
                        {DEGREE_DISPLAY[form.degreeLevel] || "Master's"}
                      </span>
                      <span className="rounded-xl bg-[#D1FAE5]/60 px-2.5 py-1 text-[11px] font-bold text-[#064E3B] tabular-nums">
                        Min GPA {Number(form.minimumGPA).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E7E5E4] pt-3">
                      <div>
                        <span className="block text-[10px] font-bold text-[#57534E] uppercase">Award</span>
                        <span className="text-sm font-extrabold text-[#064E3B] tabular-nums">
                          {previewFunding}
                        </span>
                      </div>
                      <span className="rounded-2xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white">
                        Review & Apply
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ================= STEP 2: AI MATCHING CRITERIA ================= */
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 rounded-3xl border border-[#E7E5E4] bg-white p-6 lg:col-span-7">
                <h2
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-sm font-extrabold text-[#1C1917] focus:outline-none"
                >
                  AI Matching Thresholds & Target Fields
                </h2>

                {/* Minimum GPA Slider */}
                <div className="rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] p-4">
                  <div className="flex items-center justify-between">
                    <label htmlFor="wiz-gpa-slider" className="text-xs font-bold text-[#1C1917]">
                      Minimum Cumulative GPA Cutoff
                    </label>
                    <span className="rounded-full bg-[#047857] px-3 py-1 text-xs font-extrabold text-white tabular-nums">
                      {Number(form.minimumGPA).toFixed(2)} / 4.00
                    </span>
                  </div>
                  <input
                    id="wiz-gpa-slider"
                    name="minimumGPA"
                    type="range"
                    min="2.0"
                    max="4.0"
                    step="0.05"
                    value={form.minimumGPA}
                    onChange={(e) => updateField("minimumGPA", Number(e.target.value))}
                    className="mt-3 w-full cursor-pointer accent-[#047857]"
                  />
                  <div className="mt-1 flex justify-between text-[10px] font-bold text-[#57534E] tabular-nums">
                    <span>2.00 Open</span>
                    <span>3.00 Standard</span>
                    <span>3.50 Honors</span>
                    <span>4.00 Top 1%</span>
                  </div>
                </div>

                {/* Multi-Select Tags for Target Fields of Study */}
                <div className="space-y-2.5">
                  <label htmlFor="wiz-custom-field" className="block text-xs font-bold text-[#1C1917]">
                    Target Fields of Study ({form.fieldOfStudy.length} selected)
                  </label>

                  <div className="flex flex-wrap gap-1.5">
                    {FIELD_SUGGESTIONS.slice(0, 12).map((field) => {
                      const active = form.fieldOfStudy.includes(field);
                      return (
                        <button
                          key={field}
                          type="button"
                          onClick={() => toggleFieldTag(field)}
                          aria-pressed={active}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                            active
                              ? "bg-[#047857] text-white shadow-2xs"
                              : "border border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] hover:border-[#047857]/40 hover:text-[#1C1917]"
                          }`}
                        >
                          {active && <Check className="h-3 w-3" aria-hidden="true" />}
                          {field}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Field Entry */}
                  <div className="flex gap-2 pt-1">
                    <input
                      id="wiz-custom-field"
                      type="text"
                      value={customTag}
                      onChange={(e) => setCustomTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomTag();
                        }
                      }}
                      placeholder="Add custom discipline (e.g., Distributed Systems)"
                      className="flex-1 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-3.5 py-2 text-xs text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomTag}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2 text-xs font-bold text-[#1C1917] transition hover:border-[#047857]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Tag
                    </button>
                  </div>
                </div>

                {/* Program Description */}
                <div>
                  <label htmlFor="wiz-desc" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
                    Program Overview & Benefits
                  </label>
                  <textarea
                    id="wiz-desc"
                    name="description"
                    rows={3}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe tuition coverage, stipend, research facilities, and selection priorities..."
                    className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Right 5 Cols: Required Documents Checklist */}
              <div className="space-y-4 rounded-3xl border border-[#E7E5E4] bg-white p-6 lg:col-span-5">
                <fieldset>
                  <legend className="text-sm font-extrabold text-[#1C1917]">
                    Required Documents Checklist
                  </legend>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    Candidates must have validated credentials before 1-click submission.
                  </p>

                  <div className="mt-4 space-y-2">
                    {REQUIRED_DOCUMENT_OPTIONS.map((doc) => {
                      const checked = form.requiredDocuments.includes(doc.id);
                      return (
                        <label
                          key={doc.id}
                          className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-xs font-bold transition ${
                            checked
                              ? "border-[#047857]/40 bg-[#D1FAE5]/40 text-[#064E3B]"
                              : "border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] hover:bg-white"
                          }`}
                        >
                          <span>{doc.label}</span>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRequiredDoc(doc.id)}
                            className="h-4 w-4 cursor-pointer accent-[#047857]"
                          />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-3 text-xs font-bold text-[#1C1917]">
                  <span>Publish immediately as Active</span>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => updateField("isActive", e.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-[#047857]"
                  />
                </label>
              </div>
            </div>
          )}
        </form>

        {/* Sticky Footer Navigation */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E7E5E4] bg-white px-6 py-4">
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={() => closeDialogWithAnimation(dialogRef.current, onClose)}
                className="cursor-pointer rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-bold text-[#57534E] transition hover:bg-white hover:text-[#1C1917]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-sky-200/60 transition hover:from-sky-500 hover:via-cyan-600 hover:to-blue-600"
              >
                Continue to AI Criteria
                <ArrowRight className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-bold text-[#1C1917] transition hover:bg-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Visuals
              </button>
              <button
                type="submit"
                form="scholarship-wizard-form"
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#047857] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#064E3B] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
                {saving
                  ? "Publishing..."
                  : isEditing
                    ? "Save Scholarship Changes"
                    : "Publish Scholarship"}
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
