import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import { getProviderDomainStatus } from "../../utils/providerVerification";

function VerificationStatus({ passed, pending = false, children }) {
  const styles = passed
    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
    : pending
      ? "border-blue-200 bg-blue-50 text-blue-800"
      : "border-amber-200 bg-amber-50 text-amber-900";
  const Icon = passed ? CheckCircle2 : pending ? ShieldCheck : AlertCircle;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${styles}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {children}
    </span>
  );
}

export default function ProviderVerificationOnboarding({ profile, onOpenProfileModal }) {
  const email = profile?.officialEmail || profile?.contactEmail;
  const domainStatus = getProviderDomainStatus(email, profile?.website);
  const hasLicense = Boolean(profile?.licenseDocUrl || profile?.verificationDocUrl);
  const verified = profile?.isVerified === true;
  const rejected = profile?.verificationStatus === "REJECTED";

  return (
    <section className="card space-y-4 border border-indigo-100 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">
            Provider Verification Onboarding
          </p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">
            Complete your organization verification
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Submit your organization details and accreditation PDF. Scholarship posting unlocks after Admin approval.
          </p>
        </div>
        <VerificationStatus
          passed={verified}
          pending={!verified && !rejected}
        >
          {verified ? "Verified" : rejected ? "Changes requested" : "Admin review pending"}
        </VerificationStatus>
      </div>

      <div className="flex flex-wrap gap-2">
        <VerificationStatus passed={domainStatus.state === "matched"}>
          {domainStatus.state === "matched" ? "Email and website domains match" : domainStatus.message}
        </VerificationStatus>
        <VerificationStatus passed={profile?.isTrustedDomain === true}>
          {profile?.isTrustedDomain === true ? "Trusted academic/org domain" : "Standard domain"}
        </VerificationStatus>
        <VerificationStatus passed={hasLicense}>
          {hasLicense
            ? `License PDF submitted${profile?.licenseNumber ? ` · ${profile.licenseNumber}` : ""}`
            : "License number and PDF required"}
        </VerificationStatus>
        {hasLicense && (
          <VerificationStatus passed={profile?.docMatchesOrgName === true}>
            {profile?.docMatchesOrgName === true
              ? "Document text matched"
              : "Document text needs Admin review"}
          </VerificationStatus>
        )}
      </div>

      {rejected && profile?.rejectionReason && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          Admin feedback: {profile.rejectionReason}
        </p>
      )}

      <button
        type="button"
        onClick={onOpenProfileModal}
        className="btn-primary px-4 py-2.5 text-sm"
      >
        {hasLicense ? "Update verification details" : "Submit verification details"}
      </button>
    </section>
  );
}
