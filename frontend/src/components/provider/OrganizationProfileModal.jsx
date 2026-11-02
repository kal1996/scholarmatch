import { useState, useEffect } from "react";
import api from "../../api";
import { COUNTRIES, readApiError } from "./providerConstants";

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
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setForm({
        organizationName: initialData.organizationName || "",
        country: initialData.country || "",
        description: initialData.description || "",
        website: initialData.website || "",
        contactEmail: initialData.contactEmail || "",
        phone: initialData.phone || "",
      });
    } else {
      setForm({
        organizationName: "",
        country: "",
        description: "",
        website: "",
        contactEmail: "",
        phone: "",
      });
    }
    setError("");
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.organizationName.trim()) {
      setError("Organization Name is required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let response;
      if (initialData && initialData.id) {
        // Update existing profile
        response = await api.put("/organizer/profile", form);
      } else {
        // Create new profile
        response = await api.post("/organizer/profile", form);
      }

      const saved = response.data?.profile || form;
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(readApiError(err, "Failed to save organization profile."));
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
              onClick={onClose}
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
                Official Website
              </label>
              <input
                id="website"
                name="website"
                type="url"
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
                Public Inquiries Email
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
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

          {/* Footer actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            {!isForcedSetup && (
              <button
                type="button"
                onClick={onClose}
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
