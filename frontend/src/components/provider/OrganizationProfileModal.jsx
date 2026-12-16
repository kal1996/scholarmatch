import { useState, useEffect, useRef } from "react";
import api from "../../api";
import { COUNTRIES, readApiError } from "./providerConstants";
import { getProviderDomainStatus } from "../../utils/providerVerification";

export default function OrganizationProfileModal({
  isOpen,
  onClose,
  initialData,
  onSaved,
  isForcedSetup = false,
}) {
  const [form, setForm] = useState({
    organizationName: "",
    country: "",
    description: "",
    website: "",
    contactEmail: "",
    licenseNumber: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [verificationFile, setVerificationFile] = useState(null);
  const verificationInputRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        organizationName: initialData.organizationName || "",
        country: initialData.country || "",
        description: initialData.description || "",
        website: initialData.website || "",
        contactEmail: initialData.officialEmail || initialData.contactEmail || "",
        licenseNumber: initialData.licenseNumber || "",
        phone: initialData.phone || "",
      });
    } else {
      setForm({
        organizationName: "",
        country: "",
        description: "",
        website: "",
        contactEmail: "",
        licenseNumber: "",
        phone: "",
      });
    }
    setError("");
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  function handleClose() {
    setUploadError("");
    setVerificationFile(null);
    if (verificationInputRef.current) verificationInputRef.current.value = "";
    onClose();
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  }

  function handleVerificationFileChange(event) {
    const file = event.target.files?.[0] || null;
    if (!file) return;
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("Choose a PDF accreditation or license document.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Verification PDFs must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setVerificationFile(file);
    setUploadError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.organizationName.trim()) {
      setError("Organization Name is required.");
      return;
    }
    if (!form.licenseNumber.trim()) {
      setError("A registration or accreditation license number is required.");
      return;
    }

    const domainStatus = getProviderDomainStatus(form.contactEmail, form.website);
    if (domainStatus.state !== "matched") {
      setError(domainStatus.message);
      return;
    }

    const existingDocument =
      initialData?.licenseDocUrl || initialData?.verificationDocUrl;
    const licenseNumberChanged =
      initialData?.licenseNumber &&
      form.licenseNumber.trim() !== initialData.licenseNumber;
    if ((!existingDocument || licenseNumberChanged) && !verificationFile) {
      setUploadError("Upload an official accreditation or license PDF (5 MB maximum).");
      return;
    }

    setLoading(true);
    setError("");
    setUploadError("");

    try {
      let response;
      if (initialData && initialData.id) {
        // Update existing profile
        response = await api.put("/organizer/profile", form);
      } else {
        // Create new profile
        response = await api.post("/organizer/profile", form);
      }

      let saved = response.data?.profile || form;
      if (verificationFile) {
        const document = new FormData();
        document.append("licenseNumber", form.licenseNumber.trim());
        document.append("file", verificationFile);
        try {
          const documentResponse = await api.post(
            "/organizer/profile/verification-document",
            document
          );
          saved = documentResponse.data?.profile || saved;
          onSaved(saved);
          setVerificationFile(null);
        } catch (uploadErr) {
          onSaved(saved);
          setUploadError(
            `Profile details were saved, but the verification document could not be uploaded: ${readApiError(uploadErr, "Please try again.")}`
          );
          return;
        }
      } else {
        onSaved(saved);
      }
      handleClose();
    } catch (err) {
      setError(readApiError(err, "Failed to save organization profile."));
    } finally {
      setLoading(false);
    }
  }

  const domainStatus = getProviderDomainStatus(form.contactEmail, form.website);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-lift border border-slate-200 animate-pop">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">
              {initialData?.id ? "Edit Organization Profile" : "Setup Organization Profile"}
            </h2>
            <p className="mt-1 text-xs text-brand-100">
              {isForcedSetup
                ? "Please set up your organization details to start posting scholarships and reviewing applicants."
                : "Manage how your foundation or organization appears to students worldwide."}
            </p>
          </div>
          {!isForcedSetup && (
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-full p-1.5 text-brand-200 hover:bg-white/10 hover:text-white transition"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl">
              {error}
            </div>
          )}
          {uploadError && (
            <div className="p-3 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl">
              {uploadError}
            </div>
          )}

          {/* Organization Name */}
          <div>
            <label className="label" htmlFor="organizationName">
              Organization Name <span className="text-red-500">*</span>
            </label>
            <input
              id="organizationName"
              name="organizationName"
              type="text"
              required
              value={form.organizationName}
              onChange={handleChange}
              placeholder="e.g. Mastercard Foundation, Rhodes Trust, Tech Scholars Inc."
              className="input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Country */}
            <div>
              <label className="label" htmlFor="country">
                Headquarters Country
              </label>
              <select
                id="country"
                name="country"
                value={form.country}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select country</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Official Website */}
            <div>
              <label className="label" htmlFor="website">
                Official Website <span className="text-red-500">*</span>
              </label>
              <input
                id="website"
                name="website"
                type="text"
                required
                value={form.website}
                onChange={handleChange}
                placeholder="https://example.org"
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Contact Email */}
            <div>
              <label className="label" htmlFor="contactEmail">
                Official Organization Email <span className="text-red-500">*</span>
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                required
                value={form.contactEmail}
                onChange={handleChange}
                placeholder="scholarships@foundation.org"
                className="input"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="label" htmlFor="phone">
                Contact Phone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 555-0199"
                className="input"
              />
            </div>
          </div>

          <div
            className={`rounded-xl border px-3 py-2 text-xs font-medium ${
              domainStatus.state === "matched"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : domainStatus.state === "incomplete"
                  ? "border-slate-200 bg-slate-50 text-slate-600"
                  : "border-red-200 bg-red-50 text-red-800"
            }`}
            role="status"
          >
            {domainStatus.state === "matched" ? "✓ " : domainStatus.state === "incomplete" ? "" : "⚠ "}
            {domainStatus.message}
          </div>

          {/* Description */}
          <div>
            <label className="label" htmlFor="description">
              About the Organization / Mission Statement
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your organization's mission, target impact, and scholarship commitment..."
              className="input resize-none"
            />
          </div>

          <div>
            <label className="label" htmlFor="licenseNumber">
              Registration / Accreditation License Number <span className="text-red-500">*</span>
            </label>
            <input
              id="licenseNumber"
              name="licenseNumber"
              type="text"
              required
              maxLength={120}
              value={form.licenseNumber}
              onChange={handleChange}
              placeholder="TIN, business license, or accreditation ID"
              className="input"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <label className="label" htmlFor="verificationDocument">
              Official Accreditation / License PDF <span className="text-red-500">*</span>
            </label>
            <p className="mb-3 text-xs leading-5 text-slate-500">
              Upload a readable PDF, up to 5 MB. Its text is checked for your organization name or license number.
            </p>
            {(initialData?.verificationDocFileName || initialData?.licenseDocUrl || initialData?.verificationDocUrl) && !verificationFile && (
              <p className="mb-3 truncate text-xs font-medium text-emerald-700">
                Submitted: {initialData.verificationDocFileName || "License PDF"}
              </p>
            )}
            <input
              id="verificationDocument"
              ref={verificationInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleVerificationFileChange}
              className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-brand-700 file:shadow-sm hover:file:bg-brand-50"
            />
            {verificationFile && (
              <p className="mt-2 truncate text-xs font-semibold text-brand-700">
                Selected: {verificationFile.name}
              </p>
            )}
            {initialData?.isVerified && verificationFile && (
              <p className="mt-2 text-xs text-amber-800">
                Submitting a replacement document will restart Admin verification.
              </p>
            )}
          </div>

          {/* Footer actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            {!isForcedSetup && (
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className="btn-secondary px-5 py-2.5"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary px-6 py-2.5"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving Profile...
                </>
              ) : initialData?.id ? (
                "Update Profile"
              ) : (
                "Complete Setup"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
