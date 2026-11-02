import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import {
  ICON,
  STATUS,
  deadlineLabel,
  formatFunding,
} from "./constants";

export default function RecommendationsList({
  recommendations,
  profile,
  isSaved,
  onToggleSaved,
  appliedMap,
  onApply,
}) {
  const [sortKey, setSortKey] = useState("match"); // "match" | "deadline" | "funding"
  const [filterDegree, setFilterDegree] = useState("ALL");
  const [showAll, setShowAll] = useState(false);

  const COLLAPSED_LIMIT = 4;

  const sortedRecommendations = useMemo(() => {
    let list = [...recommendations];

    if (filterDegree !== "ALL") {
      list = list.filter((r) => r.scholarship?.degreeLevel === filterDegree);
    }

    return list.sort((a, b) => {
      if (sortKey === "deadline") {
        return (
          new Date(a.scholarship?.deadline || 0) -
          new Date(b.scholarship?.deadline || 0)
        );
      }
      if (sortKey === "funding") {
        return (
          (b.scholarship?.fundingAmount || 0) - (a.scholarship?.fundingAmount || 0)
        );
      }
      return (b.score || 0) - (a.score || 0);
    });
  }, [recommendations, sortKey, filterDegree]);

  const displayedRecommendations = showAll
    ? sortedRecommendations.slice(0, 8)
    : sortedRecommendations.slice(0, COLLAPSED_LIMIT);

  return (
    <section className="reveal card" style={{ "--delay": "180ms" }} aria-label="Personalized Recommendations">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
            <Icon path={ICON.sparkles} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Recommended for You
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by your profile's academic match
            </p>
          </div>
        </div>

        {profile && recommendations.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Sort Filter Buttons */}
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {[
                ["match", "Best Match"],
                ["deadline", "Deadline"],
                ["funding", "Funding"],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSortKey(key)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    sortKey === key
                      ? "bg-white text-brand-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {!profile ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon path={ICON.document} className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-display text-base font-bold text-slate-800">
            Complete your profile to unlock smart matches
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            Provide your major, degree level, GPA, and country to receive personalized scholarship recommendations with match scores.
          </p>
          <Link to="/student/profile" className="btn-primary mt-5">
            Create Academic Profile
          </Link>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
          <p className="font-semibold text-sm text-slate-800">No matching scholarships right now</p>
          <p className="mt-1 text-xs text-slate-500">
            Check back soon as new grants and opportunities are published regularly.
          </p>
          <Link to="/scholarships" className="btn-secondary mt-4 px-4 py-1.5 text-xs">
            Browse All Available Scholarships
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {displayedRecommendations.map(({ scholarship, score, reasons }) => {
              const deadline = deadlineLabel(scholarship.deadline);
              const match = Math.min(score, 100);
              const bookmarked = isSaved(scholarship.id);
              const applied = appliedMap.get(scholarship.id);

              return (
                <article
                  key={scholarship.id}
                  className="group animate-fade-in relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-md"
                >
                  <div>
                    {/* Header: Provider & Bookmark */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-brand-600">
                          {scholarship.provider}
                        </p>
                        <span className={`badge mt-1.5 ${deadline.className}`}>
                          {deadline.text}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleSaved(scholarship)}
                        aria-label={bookmarked ? "Remove from saved" : "Save for later"}
                        className={`relative z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all duration-200 ${
                          bookmarked
                            ? "border-accent-300 bg-accent-50 text-accent-600"
                            : "border-slate-200 bg-white text-slate-400 hover:border-accent-300 hover:text-accent-600"
                        }`}
                      >
                        <Icon path={ICON.bookmark} className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} />
                      </button>
                    </div>

                    {/* Title */}
                    <h3 className="mt-3 line-clamp-2 font-display text-base font-bold text-slate-900 group-hover:text-brand-700">
                      <Link
                        to={`/scholarships/${scholarship.id}`}
                        className="after:absolute after:inset-0"
                      >
                        {scholarship.title}
                      </Link>
                    </h3>

                    {/* Funding & Degree info */}
                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {formatFunding(scholarship)} • {scholarship.degreeLevel || "Any Degree"}
                    </p>

                    {/* Match Score Bar */}
                    <div className="mt-3.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-600">Compatibility Match</span>
                        <span className="text-brand-700">{match}%</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-indigo-600 transition-all duration-500"
                          style={{ width: `${match}%` }}
                        />
                      </div>
                    </div>

                    {/* Match Reason Chips */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {reasons.slice(0, 2).map((reason) => (
                        <span key={reason} className="chip text-[11px]">
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="relative z-10 mt-5 border-t border-slate-100 pt-3">
                    {applied ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Status:</span>
                        <span className={(STATUS[applied.status] || STATUS.PENDING).className}>
                          Applied • {(STATUS[applied.status] || STATUS.PENDING).label}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onApply(scholarship)}
                        className="btn-primary w-full py-2 text-xs font-bold"
                      >
                        Quick Apply
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {recommendations.length > COLLAPSED_LIMIT && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="mt-4 w-full cursor-pointer rounded-2xl border border-dashed border-slate-300 py-2.5 text-center text-xs font-bold text-brand-600 transition hover:border-brand-400 hover:bg-brand-50"
            >
              {showAll ? "Show Fewer Recommendations" : `Show All Matches (${recommendations.length})`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
