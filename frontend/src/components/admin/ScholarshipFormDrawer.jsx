import { useEffect, useRef, useState } from "react";
import api from "../../api";
import {
  AdminIcon,
  COUNTRY_SUGGESTIONS,
  CURRENCY_OPTIONS,
  DEGREE_OPTIONS,
  closeDialogAnimated,
  getErrorMessage,
  isPointerOutsideDialog,
} from "./adminConstants";

const DEFAULT_FORM = {
  title: "",
  provider: "",
  country: "",
  degreeLevel: "BACHELOR",
  fieldOfStudy: "",
  minimumGPA: "",
  fundingAmount: "",
  currency: "USD",
  deadline: "",
  categoryId: "",
  eligibility: "",
  description: "",
  applicationURL: "",
  imageURL: "",
  isActive: true,
};

function buildInitialForm(scholarship) {
  if (!scholarship) {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 45);
    return {
      ...DEFAULT_FORM,
      deadline: defaultDate.toISOString().slice(0, 10),
    };
  }
  return {
    title: scholarship.title || "",
    provider: scholarship.provider || "",
    country: scholarship.country || "",
    degreeLevel: scholarship.degreeLevel || "BACHELOR",
    fieldOfStudy: scholarship.fieldOfStudy || "",
    minimumGPA:
      scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
        ? String(scholarship.minimumGPA)
        : "",
    fundingAmount:
      scholarship.fundingAmount !== null && scholarship.fundingAmount !== undefined
        ? String(scholarship.fundingAmount)
        : "",
    currency: scholarship.currency || "USD",
    deadline: scholarship.deadline
      ? new Date(scholarship.deadline).toISOString().slice(0, 10)
      : "",
    categoryId: scholarship.categoryId || "",
    eligibility: scholarship.eligibility || "",
    description: scholarship.description || "",
    applicationURL: scholarship.applicationURL || "",
    imageURL: scholarship.imageURL || "",
    isActive: scholarship.isActive ?? true,
  };
}

function ScholarshipFormBody({ scholarship, categories, saving, setSaving, onClose, onSaved }) {
  const isEditing = Boolean(scholarship?.id);
  const [form, setForm] = useState(() => buildInitialForm(scholarship));
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title: form.title.trim(),
      provider: form.provider.trim(),
      country: form.country.trim() || null,
      degreeLevel: form.degreeLevel || null,
      fieldOfStudy: form.fieldOfStudy.trim() || null,
      minimumGPA: form.minimumGPA === "" ? null : Number(form.minimumGPA),
      fundingAmount: form.fundingAmount === "" ? null : Number(form.fundingAmount),
      currency: form.currency || "USD",
      deadline: new Date(form.deadline).toISOString(),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      eligibility: form.eligibility.trim() || null,
      description: form.description.trim(),
      applicationURL: form.applicationURL.trim() || null,
      imageURL: form.imageURL.trim() || null,
      isActive: form.isActive,
    };

    try {
      if (isEditing) {
        await api.put(`/scholarships/${scholarship.id}`, payload);
      } else {
        await api.post("/scholarships", payload);
      }
      await onSaved(
        isEditing
          ? `"${payload.title}" updated successfully.`
          : `"${payload.title}" created successfully.`
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not save scholarship."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-full w-full flex-col bg-white shadow-2xl border-l border-[#E2E8F0]">
      <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E3A8A]">
            {isEditing ? "Edit Listing" : "New Listing"}
          </span>
          <h1
            id="admin-scholarship-drawer-title"
            className="mt-1.5 text-lg font-bold text-[#0F172A]"
          >
            {isEditing ? "Edit Scholarship" : "Add New Scholarship"}
          </h1>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Configure scholarship details, eligibility, and publication visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Close scholarship form"
          className="rounded-lg p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
        >
          <AdminIcon name="close" className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-[#EF4444]"
            >
              <AdminIcon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Scholarship Title <span className="text-[#EF4444]">*</span>
                <input
                  required
                  autoFocus
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="e.g., Mastercard Foundation Scholars Program"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Provider / Organization <span className="text-[#EF4444]">*</span>
                <input
                  required
                  name="provider"
                  value={form.provider}
                  onChange={updateField}
                  placeholder="e.g., DAAD Germany"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Country / Region
                <input
                  name="country"
                  list="admin-country-suggestions"
                  value={form.country}
                  onChange={updateField}
                  placeholder="e.g., Germany or Global"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <datalist id="admin-country-suggestions">
                  {COUNTRY_SUGGESTIONS.map((country) => (
                    <option key={country} value={country} />
                  ))}
                </datalist>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Degree Level
                <select
                  name="degreeLevel"
                  value={form.degreeLevel}
                  onChange={updateField}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {DEGREE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Application Deadline <span className="text-[#EF4444]">*</span>
                <input
                  required
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={updateField}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Award Amount
                <input
                  min="0"
                  type="number"
                  name="fundingAmount"
                  value={form.fundingAmount}
                  onChange={updateField}
                  placeholder="e.g., 25000"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Currency
                <select
                  name="currency"
                  value={form.currency}
                  onChange={updateField}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {CURRENCY_OPTIONS.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Field of Study
                <input
                  name="fieldOfStudy"
                  value={form.fieldOfStudy}
                  onChange={updateField}
                  placeholder="e.g., Computer Science, Public Health"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Minimum GPA (0.0 – 4.0)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  name="minimumGPA"
                  value={form.minimumGPA}
                  onChange={updateField}
                  placeholder="e.g., 3.2"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Category
                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={updateField}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">Uncategorized</option>
                  {categories
                    .filter((category) => category.isActive)
                    .map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Description <span className="text-[#EF4444]">*</span>
                <textarea
                  required
                  rows={3}
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Summarize award coverage, academic scope, and key highlights..."
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F172A]">
                Eligibility Criteria
                <textarea
                  rows={2}
                  name="eligibility"
                  value={form.eligibility}
                  onChange={updateField}
                  placeholder="Who can apply (nationality, academic standing, leadership criteria)..."
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                External Application URL
                <input
                  type="url"
                  name="applicationURL"
                  value={form.applicationURL}
                  onChange={updateField}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Banner Image URL
                <input
                  type="url"
                  name="imageURL"
                  value={form.imageURL}
                  onChange={updateField}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </label>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <span className="block text-sm font-semibold text-[#0F172A]">
                    Publish as active listing
                  </span>
                  <span className="block text-xs text-[#64748B]">
                    Active scholarships are visible to students and open for applications.
                  </span>
                </div>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={updateField}
                  className="h-4.5 w-4.5 rounded accent-[#2563EB] cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1E3A8A] disabled:opacity-50 transition cursor-pointer"
          >
            {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Scholarship"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ScholarshipFormDrawer({
  scholarship,
  categories,
  onClose,
  onSaved,
}) {
  const isOpen = scholarship !== undefined;
  const dialogRef = useRef(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      closeDialogAnimated(dialog);
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let pressedOutside = false;

    function handleCancel(event) {
      event.preventDefault();
      requestClose();
    }

    function handlePointerDown(event) {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isPointerOutsideDialog(event, dialog);
      }
    }

    function handlePointerUp(event) {
      if (
        !("closedBy" in HTMLDialogElement.prototype) &&
        pressedOutside &&
        isPointerOutsideDialog(event, dialog)
      ) {
        requestClose();
      }
      pressedOutside = false;
    }

    function handleClose() {
      if (isOpen) {
        onClose();
      }
    }

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    dialog.addEventListener("close", handleClose);

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
      dialog.removeEventListener("close", handleClose);
    };
  });

  async function requestClose() {
    if (saving) return;
    await closeDialogAnimated(dialogRef.current);
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      closedby={saving ? "none" : "any"}
      aria-labelledby="admin-scholarship-drawer-title"
      className="admin-slideover"
    >
      {isOpen && (
        <ScholarshipFormBody
          key={scholarship?.id ?? "new"}
          scholarship={scholarship}
          categories={categories}
          saving={saving}
          setSaving={setSaving}
          onClose={requestClose}
          onSaved={async (message) => {
            await closeDialogAnimated(dialogRef.current);
            await onSaved(message);
          }}
        />
      )}
    </dialog>
  );
}
