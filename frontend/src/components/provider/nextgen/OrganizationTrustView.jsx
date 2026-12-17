import { useRef, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileCheck2,
  Globe,
  ImagePlus,
  Mail,
  Save,
  ShieldCheck,
  Upload,
} from "lucide-react";
import api from "../../../api";
import { getProviderDomainStatus } from "../../../utils/providerVerification";
import { getProviderInitials } from "../../student/nextgen/mockStudentData";
import { COUNTRIES, readApiError } from "../providerConstants";

export default function OrganizationTrustView({
  profile,
  isProviderVerified,
  demoMode,
  onProfileSaved,
  addToast,
}) {
  const logoInputRef = useRef(null);
  const licenseInputRef = useRef(null);

  const [form, setForm] = useState({
    organizationName: profile?.organizationName || profile?.orgName || "University of Gondar",
    organizationType: profile?.organizationType || "Public Research University",
    country: profile?.country || "Ethiopia",
    website: profile?.website || "https://uog.edu.et",
    contactEmail: profile?.contactEmail || profile?.officialEmail || "admissions@uog.edu.et",
    phone: profile?.phone || "+251581141231",
    licenseNumber: profile?.licenseNumber || "HERQA-ET-2026-UOG-01",
    description: profile?.description || "",
    logoDataUrl: profile?.logoDataUrl || "",
  });

  const [licenseFile, setLicenseFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const domainStatus = getProviderDomainStatus(form.contactEmail, form.website);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleLogoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      addToast("Select a PNG, JPG, or SVG logo image.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("logoDataUrl", reader.result);
        addToast("Institution logo preview updated.");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleLicenseUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      addToast("Upload a PDF accreditation or charter license.", "error");
      return;
    }
    setLicenseFile(file);
    addToast(`Staged accreditation PDF: ${file.name}`);
  }

  async function handleSave(event) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    if (demoMode) {
      onProfileSaved({
        ...profile,
        ...form,
        orgName: form.organizationName,
        officialEmail: form.contactEmail,
        isTrustedDomain: domainStatus.state === "matched",
        verificationDocFileName:
          licenseFile?.name || profile?.verificationDocFileName || "UOG_HERQA_Accreditation_Charter_2026.pdf",
      });
      setSaving(false);
      return;
    }

    try {
      const payload = {
        organizationName: form.organizationName,
        organizationType: form.organizationType,
        country: form.country,
        website: form.website,
        contactEmail: form.contactEmail,
        phone: form.phone,
        licenseNumber: form.licenseNumber,
        description: form.description,
      };
      const res = profile
        ? await api.put("/organizer/profile", payload)
        : await api.post("/organizer/profile", payload);

      let saved = res.data?.profile || { ...profile, ...payload };

      if (licenseFile) {
        const fd = new FormData();
        fd.append("verificationDocument", licenseFile);
        const docRes = await api.post("/organizer/verification-document", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (docRes.data?.profile) {
          saved = docRes.data.profile;
        }
      }

      onProfileSaved({ ...saved, logoDataUrl: form.logoDataUrl });
    } catch (err) {
      addToast(readApiError(err, "Could not update organization profile."), "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12 animate-fade-in">
      {/* Left 8 Cols: Institution Identity & Bio */}
      <div className="space-y-5 rounded-3xl border border-[#E7E5E4] bg-white p-6 shadow-[0_4px_20px_-8px_rgba(28,25,23,0.06)] lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E4] pb-4">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-base font-extrabold text-white shadow-sm">
                {form.logoDataUrl ? (
                  <img
                    src={form.logoDataUrl}
                    alt={form.organizationName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getProviderInitials(form.organizationName)
                )}
              </div>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                aria-label="Upload institution logo"
                className="absolute -right-1.5 -bottom-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E7E5E4] bg-white text-[#1C1917] shadow-xs transition hover:border-[#047857] hover:text-[#047857]"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-[#1C1917]">
                  {form.organizationName || "Organization Name"}
                </h2>
                {isProviderVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-extrabold text-[#047857]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified Institution
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#D97706]">
                    Pending Admin Review
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#57534E]">
                Upload your official emblem and maintain verified domain & accreditation records.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#047857] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#064E3B] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5 text-[#D1FAE5]" aria-hidden="true" />
            {saving ? "Saving..." : "Save Trust Settings"}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="org-name" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
              Institution / Foundation Name
            </label>
            <input
              id="org-name"
              type="text"
              required
              value={form.organizationName}
              onChange={(e) => updateField("organizationName", e.target.value)}
              className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="org-country" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
              Headquarters Country
            </label>
            <select
              id="org-country"
              value={form.country}
              onChange={(e) => updateField("country", e.target.value)}
              className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="org-website" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
              Official Website
            </label>
            <input
              id="org-website"
              type="url"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              value={form.website}
              onChange={(e) => updateField("website", e.target.value)}
              className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="org-email" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
              Official Admissions Email
            </label>
            <input
              id="org-email"
              type="email"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              value={form.contactEmail}
              onChange={(e) => updateField("contactEmail", e.target.value)}
              className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="org-phone" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
              Admissions Office Phone
            </label>
            <input
              id="org-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="org-license" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
              Accreditation / Charter Number
            </label>
            <input
              id="org-license"
              type="text"
              value={form.licenseNumber}
              onChange={(e) => updateField("licenseNumber", e.target.value)}
              className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-xs font-semibold text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="org-bio" className="mb-1.5 block text-xs font-bold text-[#1C1917]">
            Organization Bio & Mission Statement
          </label>
          <textarea
            id="org-bio"
            rows={4}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe your university or foundation's scholarship mission..."
            className="w-full rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-3 text-xs leading-relaxed text-[#1C1917] focus:border-[#047857] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Right 4 Cols: Domain & Accreditation License Verification */}
      <div className="space-y-4 lg:col-span-4">
        {/* Verified Domain Status Card */}
        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(28,25,23,0.06)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#1C1917] uppercase">
              <Globe className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              Domain Verification
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                domainStatus.state === "matched"
                  ? "bg-[#D1FAE5] text-[#047857]"
                  : "bg-[#FEF3C7] text-[#D97706]"
              }`}
            >
              {domainStatus.state === "matched" ? "Trusted Domain" : "Action Needed"}
            </span>
          </div>

          <div className="mt-3 rounded-2xl bg-[#F9F8F6] p-3.5 text-xs">
            <div className="flex items-center gap-2 font-extrabold text-[#1C1917]">
              {domainStatus.state === "matched" ? (
                <ShieldCheck className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              )}
              <span>{domainStatus.websiteDomain || "uog.edu.et"}</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#57534E]">
              {domainStatus.message}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-[11px] text-[#57534E]">
              <Mail className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
              <span className="truncate font-semibold text-[#1C1917]">{form.contactEmail}</span>
            </div>
          </div>
        </div>

        {/* Accreditation License Status Card */}
        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-[0_4px_20px_-8px_rgba(28,25,23,0.06)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-[#1C1917] uppercase">
              <Building2 className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              Accreditation License
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                isProviderVerified
                  ? "bg-[#D1FAE5] text-[#047857]"
                  : "bg-[#FEF3C7] text-[#D97706]"
              }`}
            >
              {isProviderVerified ? "Approved" : "Under Review"}
            </span>
          </div>

          <div className="mt-3 rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] p-3.5">
            <div className="flex items-start gap-2.5">
              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#1C1917]">
                  {licenseFile?.name ||
                    profile?.verificationDocFileName ||
                    "UOG_HERQA_Accreditation_Charter_2026.pdf"}
                </p>
                <p className="mt-0.5 text-[11px] text-[#57534E]">
                  License #{form.licenseNumber || "Pending"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => licenseInputRef.current?.click()}
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs font-bold text-[#1C1917] transition hover:border-[#047857] hover:text-[#047857]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Replace Accreditation PDF
            </button>
            <input
              ref={licenseInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleLicenseUpload}
              className="sr-only"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
