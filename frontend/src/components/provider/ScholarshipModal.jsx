import { useState, useEffect } from "react";
import api from "../../api";
import {
  DEGREE_OPTIONS,
  CURRENCY_OPTIONS,
  FIELD_SUGGESTIONS,
  COUNTRIES,
  readApiError,
} from "./providerConstants";

function parseFields(value) {
  return Array.isArray(value)
    ? value
    : String(value || "")
        .split(",")
        .map((field) => field.trim())
        .filter(Boolean);
}

export default function ScholarshipModal({
  isOpen,
  onClose,
  scholarship,
  defaultProviderName = "",
  onSuccess,
}) {
  const isEditing = Boolean(scholarship?.id);

  const [form, setForm] = useState({
    title: "",
    description: "",
    provider: "",
    deadline: "",
    country: "",
    degreeLevel: "",
    fieldOfStudy: [],
    minimumGPA: "",
    fundingAmount: "",
    fundingType: "",
    currency: "USD",
    eligibility: "",
    applicationURL: "",
    imageURL: "",
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customField, setCustomField] = useState("");

  useEffect(() => {
    if (scholarship) {
      let formattedDeadline = "";
      if (scholarship.deadline) {
        try {
          formattedDeadline = new Date(scholarship.deadline)
            .toISOString()
            .split("T")[0];
        } catch {
          formattedDeadline = "";
        }
      }

      setForm({
        title: scholarship.title || "",
        description: scholarship.description || "",
        provider: scholarship.provider || defaultProviderName || "",
        deadline: formattedDeadline,
        country: scholarship.country || "",
        degreeLevel: scholarship.degreeLevel || "",
        fieldOfStudy: parseFields(scholarship.fieldOfStudy),
        minimumGPA:
          scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
            ? String(scholarship.minimumGPA)
            : "",
        fundingAmount:
          scholarship.fundingAmount !== null && scholarship.fundingAmount !== undefined
            ? String(scholarship.fundingAmount)
            : "",
        fundingType: scholarship.fundingType || "",
        currency: scholarship.currency || "USD",
        eligibility: scholarship.eligibility || "",
        applicationURL: scholarship.applicationURL || "",
        imageURL: scholarship.imageURL || "",
        isActive: scholarship.isActive !== undefined ? scholarship.isActive : true,
      });
    } else {
      // Default creation state
      const defaultDeadline = new Date();
      defaultDeadline.setDate(defaultDeadline.getDate() + 45); // 45 days from today
      const formattedDeadline = defaultDeadline.toISOString().split("T")[0];

      setForm({
        title: "",
        description: "",
        provider: defaultProviderName || "",
        deadline: formattedDeadline,
        country: "",
        degreeLevel: "BACHELOR",
        fieldOfStudy: [],
        minimumGPA: "",
        fundingAmount: "",
        fundingType: "",
        currency: "USD",
        eligibility: "",
        applicationURL: "",
        imageURL: "",
        isActive: true,
      });
    }
    setCustomField("");
    setError("");
  }, [scholarship, defaultProviderName, isOpen]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
  }

  function handleFieldSuggestion(field) {
    setForm((prev) => ({
      ...prev,
      fieldOfStudy: prev.fieldOfStudy.includes(field)
        ? prev.fieldOfStudy.filter((selected) => selected !== field)
        : [...prev.fieldOfStudy, field],
    }));
  }

  function addCustomField() {
    const field = customField.trim();
    if (field && !form.fieldOfStudy.some((selected) => selected.toLowerCase() === field.toLowerCase())) {
      setForm((prev) => ({ ...prev, fieldOfStudy: [...prev.fieldOfStudy, field] }));
    }
    setCustomField("");
  }

  function handleBannerFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Banner image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, imageURL: String(reader.result) }));
      setError("");
    };
    reader.onerror = () => setError("Could not read the selected banner image.");
    reader.readAsDataURL(file);
  }

  function removeBanner() {
    setForm((prev) => ({ ...prev, imageURL: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Please provide a scholarship title.");
      return;
    }
    if (!form.description.trim()) {
      setError("Please provide a description of the scholarship.");
      return;
    }
    if (!form.deadline) {
      setError("Please select an application deadline.");
      return;
    }

    setLoading(true);
    setError("");

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      provider: form.provider.trim() || defaultProviderName,
      deadline: new Date(form.deadline).toISOString(),
      country: form.country || null,
      degreeLevel: form.degreeLevel || null,
      fieldOfStudy: form.fieldOfStudy.join(", ") || null,
      minimumGPA: form.minimumGPA !== "" ? Number(form.minimumGPA) : null,
      fundingAmount: form.fundingAmount !== "" ? Number(form.fundingAmount) : null,
      fundingType: form.fundingType || null,
      currency: form.currency || "USD",
      eligibility: form.eligibility.trim() || null,
      applicationURL: form.applicationURL.trim() || null,
      imageURL: form.imageURL.trim() || null,
      isActive: form.isActive,
    };

    try {
      let res;
      if (isEditing) {
        res = await api.put(`/organizer/scholarships/${scholarship.id}`, payload);
      } else {
        res = await api.post("/organizer/scholarships", payload);
      }

      onSuccess(res.data?.scholarship || payload);
      onClose();
    } catch (err) {
      setError(readApiError(err, "Failed to save scholarship."));
    } finally {
      setLoading(false);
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
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 px-6 py-5 text-white flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold">
              {isEditing ? "Edit Scholarship" : "Post a New Scholarship"}
            </h2>
            <p className="mt-1 text-xs text-brand-100">
              {isEditing
                ? "Update your scholarship requirements, deadlines, or funding amount."
                : "Fill in the scholarship details to publish it for students globally."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-brand-200 hover:bg-white/10 hover:text-white transition"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl">
              {error}
            </div>
          )}

          {/* Title & Provider */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="title">
                Scholarship Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. 2026 Future Leaders in STEM Scholarship"
                className="input"
              />
            </div>

            <div>
              <label className="label" htmlFor="provider">
                Awarding Organization / Provider
              </label>
              <input
                id="provider"
                name="provider"
                type="text"
                value={form.provider}
                onChange={handleChange}
                placeholder={defaultProviderName || "Organization Name"}
                className="input"
              />
            </div>

            <div>
              <label className="label" htmlFor="deadline">
                Application Deadline <span className="text-red-500">*</span>
              </label>
              <input
                id="deadline"
                name="deadline"
                type="date"
                required
                value={form.deadline}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label" htmlFor="description">
              Summary / Overview <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              required
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the objective, benefits, and whom this scholarship is intended for..."
              className="input resize-none"
            />
          </div>

          {/* Academic Criteria: Degree Level & GPA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="degreeLevel">
                Target Degree Level
              </label>
              <select
                id="degreeLevel"
                name="degreeLevel"
                value={form.degreeLevel}
                onChange={handleChange}
                className="input"
              >
                <option value="">Any Degree Level</option>
                {DEGREE_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label} - {d.desc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="minimumGPA">
                Minimum GPA (Optional, 4.0 scale)
              </label>
              <input
                id="minimumGPA"
                name="minimumGPA"
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                value={form.minimumGPA}
                onChange={handleChange}
                placeholder="e.g. 3.20"
                className="input"
              />
            </div>
          </div>

          {/* Field of Study tags */}
          <div>
            <p className="label">
              Target Fields of Study
            </p>
            <div id="fieldOfStudy" aria-label="Select target fields of study" className="mt-2 flex flex-wrap gap-2">
              {FIELD_SUGGESTIONS.map((field) => {
                const selected = form.fieldOfStudy.includes(field);
                return (
                <button
                  key={field}
                  type="button"
                  onClick={() => handleFieldSuggestion(field)}
                  aria-pressed={selected}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    selected
                      ? "border-brand-300 bg-brand-50 text-brand-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50"
                  }`}
                >
                  {selected ? "✓ " : "+ "}{field}
                </button>
                );
              })}
            </div>
            {form.fieldOfStudy.some((field) => !FIELD_SUGGESTIONS.includes(field)) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {form.fieldOfStudy
                  .filter((field) => !FIELD_SUGGESTIONS.includes(field))
                  .map((field) => (
                  <button
                    key={field}
                    type="button"
                    onClick={() => handleFieldSuggestion(field)}
                    className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
                  >
                    {field} ×
                  </button>
                  ))}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={customField}
                onChange={(event) => setCustomField(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCustomField();
                  }
                }}
                placeholder="Add another field"
                className="input py-2 text-sm"
              />
              <button type="button" onClick={addCustomField} className="btn-secondary shrink-0 px-3 text-xs">
                Add field
              </button>
            </div>
          </div>

          {/* Country & Funding */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div>
              <label className="label" htmlFor="country">
                Eligible Country / Region
              </label>
              <select
                id="country"
                name="country"
                value={form.country}
                onChange={handleChange}
                className="input"
              >
                <option value="">Any Country (Global)</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="fundingType">
                Funding Type
              </label>
              <select
                id="fundingType"
                name="fundingType"
                value={form.fundingType}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select funding type</option>
                <option value="FULL_TUITION">Full Tuition</option>
                <option value="PARTIAL">Partial Funding</option>
                <option value="STIPEND_INCLUDED">Stipend Included</option>
              </select>
            </div>

            <div>
              <label className="label" htmlFor="fundingAmount">
                Award Amount
              </label>
              <input
                id="fundingAmount"
                name="fundingAmount"
                type="number"
                step="100"
                min="0"
                value={form.fundingAmount}
                onChange={handleChange}
                placeholder="e.g. 10000"
                className="input"
              />
            </div>

            <div>
              <label className="label" htmlFor="currency">
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className="input"
              >
                {CURRENCY_OPTIONS.map((cur) => (
                  <option key={cur.code} value={cur.code}>
                    {cur.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Eligibility Criteria Details */}
          <div>
            <label className="label" htmlFor="eligibility">
              Eligibility & Selection Criteria
            </label>
            <textarea
              id="eligibility"
              name="eligibility"
              rows={2}
              value={form.eligibility}
              onChange={handleChange}
              placeholder="e.g. Must be enrolled full-time, demonstrate community leadership, submit academic transcripts..."
              className="input resize-none"
            />
          </div>

          {/* Application URL & Banner Image */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="applicationURL">
                External Application Link (Optional)
              </label>
              <input
                id="applicationURL"
                name="applicationURL"
                type="url"
                value={form.applicationURL}
                onChange={handleChange}
                placeholder="https://yourorganization.org/apply"
                className="input"
              />
            </div>

            <div>
              <label className="label" htmlFor="bannerFile">
                Banner Image (Optional)
              </label>
              {form.imageURL ? (
                <div className="relative h-32 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  <img
                    src={form.imageURL}
                    alt="Scholarship banner preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute right-2 top-2 flex gap-2">
                    <label
                      htmlFor="bannerFile"
                      className="cursor-pointer rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-white"
                    >
                      Replace
                    </label>
                    <button
                      type="button"
                      onClick={removeBanner}
                      className="rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-bold text-red-600 shadow-sm hover:bg-white"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="bannerFile"
                  className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-brand-400 hover:bg-brand-50/40 transition"
                >
                  <svg className="mb-2 h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-xs font-bold">Upload banner image</span>
                  <span className="mt-1 text-[10px]">PNG, JPG or WebP up to 5 MB</span>
                </label>
              )}
              <input
                id="bannerFile"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleBannerFile}
                className="hidden"
              />
              <div className="mt-2">
                <label className="sr-only" htmlFor="imageURL">Banner image URL</label>
                <input
                  id="imageURL"
                  name="imageURL"
                  type="url"
                  value={form.imageURL.startsWith("data:image/") ? "" : form.imageURL}
                  onChange={handleChange}
                  placeholder="Or paste an image URL"
                  className="input py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Active status */}
          <div className="pt-2 flex items-center gap-3">
            <input
              id="isActive"
              name="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 accent-brand-600 cursor-pointer"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-slate-700 select-none cursor-pointer">
              Active listing (accepting applications from students)
            </label>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn-secondary px-5 py-2.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-6 py-2.5"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                "Update Scholarship"
              ) : (
                "Publish Scholarship"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
