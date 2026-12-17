import { useState, useMemo } from "react";
import { formatFunding, deadlineLabel, formatDate } from "../dashboard/constants";

export default function FindScholarshipsView({
  scholarships = [],
  recommendations = [],
  profile,
  documents = [],
  searchQuery = "",
  onSearchChange = () => {},
  onApplyClick,
  onSaveToggle,
  isSaved,
}) {
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [fieldFilter, setFieldFilter] = useState("ALL");
  const [fundingFilter, setFundingFilter] = useState("ALL");
  const [deadlineFilter, setDeadlineFilter] = useState("ALL");
  const [selectedScholarship, setSelectedScholarship] = useState(null);

  const profileGateIncomplete = Number(profile?.profileCompletion || 0) < 100;

  const recommendationMatches = useMemo(
    () => new Map(recommendations.map((rec) => [rec.scholarship?.id, rec])),
    [recommendations]
  );

  function getFundingType(s) {
    if ((s.fundingAmount || 0) >= 30000) return "FULL";
    if ((s.fundingAmount || 0) >= 15000) return "PARTIAL";
    if (s.benefits && /stipend/i.test(s.benefits)) return "STIPEND";
    return "GRANT";
  }

  // Derive unique countries and fields for filters
  const countries = useMemo(() => {
    const set = new Set();
    scholarships.forEach((s) => {
      if (s.country) set.add(s.country);
    });
    return ["ALL", ...Array.from(set).sort()];
  }, [scholarships]);

  const fields = useMemo(() => {
    const set = new Set();
    scholarships.forEach((s) => {
      if (s.fieldOfStudy) set.add(s.fieldOfStudy);
    });
    return ["ALL", ...Array.from(set).sort()];
  }, [scholarships]);

  // Filtered scholarships
  const filtered = useMemo(() => {
    return scholarships.filter((s) => {
      if (!s.isActive) return false;

      if (countryFilter !== "ALL" && s.country?.toLowerCase() !== countryFilter.toLowerCase()) {
        return false;
      }

      if (degreeFilter !== "ALL" && s.degreeLevel !== degreeFilter) {
        return false;
      }

      if (fieldFilter !== "ALL" && !s.fieldOfStudy?.toLowerCase().includes(fieldFilter.toLowerCase())) {
        return false;
      }

      if (fundingFilter !== "ALL" && getFundingType(s) !== fundingFilter) {
        return false;
      }

      if (deadlineFilter !== "ALL") {
        const deadline = new Date(s.deadline);
        const days = Math.ceil((deadline - new Date()) / 86400000);
        if (deadlineFilter === "30_DAYS" && (days < 0 || days > 30)) return false;
        if (deadlineFilter === "90_DAYS" && (days < 0 || days > 90)) return false;
        if (deadlineFilter === "URGENT" && (days < 0 || days > 7)) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = s.title?.toLowerCase().includes(q);
        const matchProvider = s.provider?.toLowerCase().includes(q);
        const matchDesc = s.description?.toLowerCase().includes(q);
        const matchField = s.fieldOfStudy?.toLowerCase().includes(q);
        const matchCountry = s.country?.toLowerCase().includes(q);
        if (!matchTitle && !matchProvider && !matchDesc && !matchField && !matchCountry) {
          return false;
        }
      }

      return true;
    });
  }, [scholarships, countryFilter, degreeFilter, fieldFilter, fundingFilter, deadlineFilter, searchQuery]);

  return (
    <div className="space-y-6 animate-fade-in">
      {profileGateIncomplete && (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">Profile is {Number(profile?.profileCompletion || 0)}% ready</p>
          <p className="mt-1 text-xs leading-relaxed">
            Complete your academic details and verify your CV and transcript before applying.
          </p>
        </div>
      )}
      {/* Header & Search Bar */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Find Scholarships</h2>
            <p className="text-xs text-slate-500">Search all verified global and regional funding opportunities</p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            Showing {filtered.length} of {scholarships.length} scholarships
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by keywords, scholarship name, provider, or major..."
            className="input pl-10 pr-4 py-3 text-sm rounded-2xl"
          />
          <svg
            className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-3.5 text-xs text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Pills / Selects */}
        <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3 lg:grid-cols-5">
          {/* Country */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Destination Country
            </label>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="input text-xs py-2"
            >
              <option value="ALL">All Countries</option>
              {countries.filter((c) => c !== "ALL").map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Degree Level */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Degree Level
            </label>
            <select
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
              className="input text-xs py-2"
            >
              <option value="ALL">All Degree Levels</option>
              <option value="DIPLOMA">Diploma</option>
              <option value="BACHELOR">Bachelor's</option>
              <option value="MASTER">Master's</option>
              <option value="PHD">PhD / Doctorate</option>
            </select>
          </div>

          {/* Field of Study */}
          <div className="col-span-2 sm:col-span-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Field of Study
            </label>
            <select
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              className="input text-xs py-2"
            >
              <option value="ALL">All Fields of Study</option>
              {fields.filter((f) => f !== "ALL").map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Funding Type
            </label>
            <select
              value={fundingFilter}
              onChange={(e) => setFundingFilter(e.target.value)}
              className="input text-xs py-2"
            >
              <option value="ALL">All Funding</option>
              <option value="FULL">Full Funding</option>
              <option value="PARTIAL">Partial Funding</option>
              <option value="STIPEND">Stipend</option>
              <option value="GRANT">Grant / Award</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Deadline
            </label>
            <select
              value={deadlineFilter}
              onChange={(e) => setDeadlineFilter(e.target.value)}
              className="input text-xs py-2"
            >
              <option value="ALL">Any Deadline</option>
              <option value="URGENT">Next 7 Days</option>
              <option value="30_DAYS">Next 30 Days</option>
              <option value="90_DAYS">Next 90 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Scholarships Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">🔍</span>
          <h3 className="text-base font-bold text-slate-900">No scholarships found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Try adjusting your search keywords or clearing some filters to see more opportunities.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              setCountryFilter("ALL");
              setDegreeFilter("ALL");
              setFieldFilter("ALL");
              setFundingFilter("ALL");
              setDeadlineFilter("ALL");
            }}
            className="mt-4 btn-secondary text-xs px-4 py-2"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((s) => {
            const dLabel = deadlineLabel(s.deadline);
            const saved = isSaved(s.id);
            const match = recommendationMatches.get(s.id);
            const matchScore = match?.score;

            return (
              <div
                key={s.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <span className="text-xs font-semibold text-brand-600 block">{s.provider}</span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5 line-clamp-2">
                        {s.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSaveToggle(s)}
                      className={`p-2 rounded-xl border transition shrink-0 ${
                        saved
                          ? "bg-amber-50 text-amber-500 border-amber-200"
                          : "text-slate-400 hover:text-amber-500 border-slate-200"
                      }`}
                      title={saved ? "Remove from saved" : "Save scholarship"}
                    >
                      ★
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {s.description}
                  </p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {matchScore !== undefined && (
                      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                        {matchScore}% Match
                      </span>
                    )}
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${dLabel.className}`}>
                      {dLabel.text}
                    </span>
                    <span className="chip">
                      📍 {s.country || "International"}
                    </span>
                    <span className="chip">
                      🎓 {s.degreeLevel || "All Degrees"}
                    </span>
                    {s.minimumGPA && (
                      <span className="chip">
                        Min GPA: {s.minimumGPA}
                      </span>
                    )}
                    {s.fieldOfStudy && (
                      <span className="chip">
                        📚 {s.fieldOfStudy}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Funding Amount</span>
                    <span className="text-sm font-extrabold text-slate-900">{formatFunding(s)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedScholarship(s)}
                      className="btn-secondary text-xs px-3 py-1.5"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => !profileGateIncomplete && onApplyClick(s)}
                      disabled={profileGateIncomplete}
                      className="btn-primary text-xs px-4 py-1.5"
                      title={profileGateIncomplete ? "Complete profile and mandatory documents before applying" : "Apply for this scholarship"}
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick View Details Modal */}
      {selectedScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-lift border border-slate-200 overflow-hidden animate-pop flex flex-col max-h-[90vh]">
            <div className="border-b border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 p-6 text-slate-900 flex items-center justify-between">
              <div>
                <span className="text-xs text-brand-300 font-semibold">{selectedScholarship.provider}</span>
                <h3 className="text-lg font-bold">{selectedScholarship.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedScholarship(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Description</h4>
                <p className="text-sm text-slate-700 leading-relaxed">{selectedScholarship.description}</p>
              </div>

              {selectedScholarship.eligibility && (
                <div className="rounded-2xl bg-brand-50/60 border border-brand-100 p-4">
                  <h4 className="text-xs font-bold text-brand-800 uppercase tracking-wider mb-1">Eligibility Criteria</h4>
                  <p className="text-xs text-brand-900 leading-relaxed">{selectedScholarship.eligibility}</p>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Funding</span>
                  <span className="text-xs font-bold text-slate-800">{formatFunding(selectedScholarship)}</span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Deadline</span>
                  <span className="text-xs font-bold text-slate-800">{formatDate(selectedScholarship.deadline)}</span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Country</span>
                  <span className="text-xs font-bold text-slate-800">{selectedScholarship.country || "Global"}</span>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Min GPA</span>
                  <span className="text-xs font-bold text-slate-800">{selectedScholarship.minimumGPA || "None"}</span>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onSaveToggle(selectedScholarship)}
                className={`btn-secondary text-xs px-4 py-2 ${
                  isSaved(selectedScholarship.id) ? "text-amber-600 bg-amber-50 border-amber-200" : ""
                }`}
              >
                {isSaved(selectedScholarship.id) ? "★ Saved to Favorites" : "☆ Save to Favorites"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const s = selectedScholarship;
                  if (!profileGateIncomplete) {
                    setSelectedScholarship(null);
                    onApplyClick(s);
                  }
                }}
                disabled={profileGateIncomplete}
                className="btn-primary text-xs px-6 py-2"
              >
                Apply for this Scholarship
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
