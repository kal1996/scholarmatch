import ProviderVerificationOnboarding from "../ProviderVerificationOnboarding";

export default function ProviderProfileView({
  profile,
  scholarships = [],
  user,
  onOpenProfileModal,
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="card p-6 bg-gradient-to-r from-brand-800 via-brand-700 to-indigo-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="chip bg-white/10 text-brand-200 border border-white/20 text-xs font-semibold">
            Brand & Public Identity
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
            Organization Profile & Public Branding
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-brand-200">
            This identity is showcased on scholarship detail pages and search results to students worldwide.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenProfileModal}
          className="btn-primary bg-white text-slate-900 hover:bg-slate-100 text-xs px-5 py-2.5 font-bold rounded-2xl shrink-0 self-start sm:self-center shadow-soft"
        >
          {profile ? "Edit Information" : "Setup Profile"}
        </button>
      </div>

      <ProviderVerificationOnboarding
        profile={profile}
        onOpenProfileModal={onOpenProfileModal}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Organization Details Card */}
        <div className="lg:col-span-2 card p-6 bg-white space-y-6 border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Organization Information
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Organization details and documents used for Admin verification
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="btn-secondary text-xs px-3.5 py-1.5"
            >
              Edit Details
            </button>
          </div>

          {profile ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Organization Name
                </span>
                <span className="font-bold text-slate-900 text-base">
                  {profile.organizationName}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Headquarters Country
                </span>
                <span className="font-semibold text-slate-900">
                  {profile.country || "Not specified"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Official Website
                </span>
                {profile.website ? (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-600 hover:underline font-semibold break-all text-xs sm:text-sm"
                  >
                    {profile.website} ↗
                  </a>
                ) : (
                  <span className="text-slate-400 italic">Not specified</span>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Public Inquiries Email
                </span>
                <span className="font-semibold text-slate-900 break-all text-xs sm:text-sm">
                  {profile.contactEmail || user?.email || "Not specified"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Contact Phone
                </span>
                <span className="font-semibold text-slate-900">
                  {profile.phone || "Not specified"}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  Accreditation / License
                </span>
                <span className={`text-xs font-semibold ${profile.verificationDocUrl ? "text-emerald-700" : "text-amber-700"}`}>
                  {profile.verificationDocFileName || (profile.verificationDocUrl ? "Document submitted" : "No document submitted")}
                </span>
                <span className="ml-2 text-xs text-slate-500">
                  {profile.isVerified ? "Organization verified" : "Pending Admin review"}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                  About Organization & Mission Statement
                </span>
                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                  {profile.description || "No mission statement or description provided yet."}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3">
              <p className="text-sm text-slate-600 font-medium">
                No organization profile information set up yet.
              </p>
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="btn-primary text-xs px-5 py-2.5"
              >
                Setup Organization Profile
              </button>
            </div>
          )}
        </div>

        {/* Right: Public Preview Card */}
        <div className="space-y-6">
          <div className="card p-6 bg-white border-slate-200 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Public Preview for Scholars
            </span>
            <p className="text-xs text-slate-500">
              This card is automatically embedded on each of your scholarship opportunity pages:
            </p>

            <div className="p-5 rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-white shadow-soft">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold text-lg shadow-soft">
                  {profile?.organizationName?.charAt(0).toUpperCase() || "O"}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {profile?.organizationName || "Your Organization"}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {profile?.country || "Global Provider"}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-5 text-slate-600 line-clamp-3">
                {profile?.description ||
                  "Committed to empowering deserving scholars through educational aid and academic mentorship."}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-brand-600 font-semibold">
                  {scholarships.length} Active {scholarships.length === 1 ? "Program" : "Programs"}
                </span>
                {profile?.website && (
                  <span className="text-slate-400 hover:text-brand-600">
                    Visit website ↗
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Tips Card */}
          <div className="rounded-3xl border border-brand-100 bg-brand-50/70 p-5 space-y-2">
            <h5 className="text-xs font-bold text-brand-900 uppercase tracking-wider">
              💡 Provider Best Practices
            </h5>
            <ul className="text-xs text-brand-800 space-y-2 list-disc pl-4 leading-relaxed">
              <li>Add your official website URL so students can verify your foundation.</li>
              <li>A compelling mission statement increases student application quality by 40%.</li>
              <li>Keep contact email updated for candidate queries regarding eligibility.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
