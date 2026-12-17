import { useState } from "react";
import { formatFunding, deadlineLabel, formatDate } from "../dashboard/constants";

export default function RecommendedView({
  recommendations = [],
  profile,
  documents = [],
  onApplyClick,
  onSaveToggle,
  isSaved,
  onNavigateTab,
}) {
  const [tierFilter, setTierFilter] = useState("ALL");
  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [fundingFilter, setFundingFilter] = useState("ALL");
  const [deadlineFilter, setDeadlineFilter] = useState("ALL");
  const [minimumScore, setMinimumScore] = useState("0");
  const countries = [...new Set(recommendations.map((rec) => rec.scholarship?.country).filter(Boolean))].sort();

  const profileIncomplete = Number(profile?.profileCompletion || 0) < 100;

  const filtered = recommendations.filter((rec) => {
    const scholarship = rec.scholarship || {};
    const score = rec.score || 0;
    const deadlineDate = scholarship.deadline ? new Date(scholarship.deadline) : null;
    const daysUntilDeadline = deadlineDate && !Number.isNaN(deadlineDate.getTime())
      ? Math.ceil((deadlineDate - new Date()) / 86400000)
      : null;
    const fundingType = (scholarship.fundingAmount || 0) >= 30000
      ? "FULL"
      : (scholarship.fundingAmount || 0) >= 15000
        ? "PARTIAL"
        : "OTHER";

    if (tierFilter === "HIGH" && score <= 85) return false;
    if (tierFilter === "MEDIUM" && (score < 60 || score > 85)) return false;
    if (score < Number(minimumScore)) return false;
    if (degreeFilter !== "ALL" && scholarship.degreeLevel !== degreeFilter) return false;
    if (countryFilter !== "ALL" && scholarship.country !== countryFilter) return false;
    if (fundingFilter !== "ALL" && fundingType !== fundingFilter) return false;
    if (deadlineFilter !== "ALL") {
      const maxDays = Number(deadlineFilter);
      if (daysUntilDeadline === null || daysUntilDeadline < 0 || daysUntilDeadline > maxDays) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {profileIncomplete && (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-bold">Profile is {Number(profile?.profileCompletion || 0)}% ready</p>
          <p className="mt-1 text-xs">
            Complete your academic details and verify your CV and transcript before applying.
          </p>
        </div>
      )}
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-700 to-blue-600 p-8 text-white shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white/20 border border-white/30 px-3 py-0.5 text-xs font-bold text-white">
                ✨ AI-powered matches
              </span>
              <span className="text-xs text-brand-100">Updated in real-time</span>
            </div>
            <h2 className="text-2xl font-bold mt-2">Recommended Scholarships</h2>
            <p className="text-sm text-brand-100 mt-1 max-w-xl">
              Ranked for your academic level ({profile?.degreeLevel || "Degree"}), GPA ({profile?.gpa || "Add GPA"}), and field of study ({profile?.major || "Major"}).
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab("academic")}
              className="rounded-2xl bg-white px-4 py-2 text-xs font-bold text-brand-700 shadow-sm hover:bg-brand-50 transition"
            >
              Update Academic Info ↗
            </button>
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5" aria-label="Filter recommendations">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTierFilter("ALL")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              tierFilter === "ALL"
                ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All Matches ({recommendations.length})
          </button>
          <button
            type="button"
            onClick={() => setTierFilter("HIGH")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              tierFilter === "HIGH"
                ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Top Matches (85%+)
          </button>
          <button
            type="button"
            onClick={() => setTierFilter("MEDIUM")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              tierFilter === "MEDIUM"
                ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white shadow-md shadow-sky-200/60"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Good Matches (60-85%)
          </button>
          </div>
          <span className="text-xs font-medium text-slate-500">Showing {filtered.length} of {recommendations.length} matches</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Degree level
            <select value={degreeFilter} onChange={(event) => setDegreeFilter(event.target.value)} className="input mt-1 py-2 text-xs">
              <option value="ALL">All degrees</option>
              <option value="DIPLOMA">Diploma</option>
              <option value="BACHELOR">Bachelor's</option>
              <option value="MASTER">Master's</option>
              <option value="PHD">PhD / Doctorate</option>
            </select>
          </label>
          <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Country / region
            <select value={countryFilter} onChange={(event) => setCountryFilter(event.target.value)} className="input mt-1 py-2 text-xs">
              <option value="ALL">All countries</option>
              {countries.map((country) => <option key={country} value={country}>{country}</option>)}
            </select>
          </label>
          <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Funding type
            <select value={fundingFilter} onChange={(event) => setFundingFilter(event.target.value)} className="input mt-1 py-2 text-xs">
              <option value="ALL">All funding</option>
              <option value="FULL">Full funding</option>
              <option value="PARTIAL">Partial funding</option>
              <option value="OTHER">Grant / other</option>
            </select>
          </label>
          <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Deadline
            <select value={deadlineFilter} onChange={(event) => setDeadlineFilter(event.target.value)} className="input mt-1 py-2 text-xs">
              <option value="ALL">Any deadline</option>
              <option value="14">Next 14 days</option>
              <option value="30">Next 30 days</option>
              <option value="90">Next 90 days</option>
            </select>
          </label>
          <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Minimum match
            <select value={minimumScore} onChange={(event) => setMinimumScore(event.target.value)} className="input mt-1 py-2 text-xs">
              <option value="0">Any score</option>
              <option value="60">60%+</option>
              <option value="70">70%+</option>
              <option value="80">80%+</option>
              <option value="85">85%+</option>
              <option value="90">90%+</option>
            </select>
          </label>
        </div>
      </section>

      {/* Recommendations List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">🎯</span>
          <h3 className="text-base font-bold text-slate-900">No matches found in this tier</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Try switching to 'All Matches' or check that your GPA and Major are filled in under Academic Information.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rec) => {
            const s = rec.scholarship;
            const dLabel = deadlineLabel(s.deadline);
            const saved = isSaved(s.id);
            const score = rec.score ?? 0;

            // Funding type display
            const fundingType = s.fundingAmount && s.fundingAmount >= 30000
              ? "Full Tuition & Living Stipend"
              : s.fundingAmount && s.fundingAmount >= 15000
              ? "Partial Tuition & Research Grant"
              : "Financial Grant / Award";

            return (
              <div
                key={s.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft flex flex-col md:flex-row gap-6 justify-between"
              >
                {/* Left Content */}
                <div className="space-y-4 flex-1">
                  {/* Top Bar with Match Score and Urgency */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Match Score Badge */}
                    <div
                      title={(rec.reasons || []).join(", ") || "Matched to your academic profile"}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700"
                    >
                      <span>⚡</span>
                      <span>{score}% Match</span>
                    </div>

                    {/* Deadline Pill */}
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${dLabel.className}`}>
                      📅 {dLabel.text} ({formatDate(s.deadline)})
                    </span>

                    {/* Funding Type Badge */}
                    <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      💵 {fundingType}
                    </span>
                  </div>

                  {/* Title & Provider */}
                  <div>
                    <span className="text-xs font-bold text-brand-600 uppercase tracking-wide">
                      {s.provider}
                    </span>
                    <span className="ml-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {s.country || "International"}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                      {s.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {s.description}
                    </p>
                  </div>

                  {/* Why the Student Qualifies */}
                  <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-2">
                      Why you qualify:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(rec.reasons || ["General student eligibility"]).map((reason, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs"
                        >
                          <span className="text-emerald-500 font-bold">✓</span> {reason}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Eligibility Requirements Preview */}
                  {s.eligibility && (
                    <div className="text-xs text-slate-500">
                      <span className="font-bold text-slate-700">Eligibility requirements: </span>
                      {s.eligibility}
                    </div>
                  )}
                </div>

                {/* Right Action Box */}
                <div className="md:w-56 shrink-0 flex flex-col justify-between pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-100 md:pl-6">
                  <div>
                    <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">
                      Funding coverage
                    </span>
                    <span className="text-xl font-extrabold text-slate-900 block mt-1">
                      {formatFunding(s)}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      {s.country ? `Destination: ${s.country}` : "Global"}
                    </span>
                  </div>

                  <div className="space-y-2 mt-6">
                    <button
                      type="button"
                      onClick={() => !profileIncomplete && onApplyClick(s)}
                      disabled={profileIncomplete}
                      className="btn-primary w-full py-2.5 text-xs font-bold"
                    >
                      View Details / Apply →
                    </button>

                    <button
                      type="button"
                      onClick={() => onSaveToggle(s)}
                      className={`btn-secondary w-full py-2 text-xs font-semibold ${
                        saved ? "text-amber-600 bg-amber-50 border-amber-200" : ""
                      }`}
                    >
                      {saved ? "★ Saved to Watchlist" : "☆ Save for Later"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
