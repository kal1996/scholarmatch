import { Link } from "react-router-dom";
import Icon from "./Icon";
import { ICON, deadlineLabel, formatDate } from "./constants";

export default function SavedDeadlinesCard({
  saved = [],
  appliedMap,
  onApply,
  onApplyClick,
  onRemoveSaved = () => {},
  savedRef,
}) {
  const upcomingSaved = (saved || [])
    .map((item) => item?.scholarship || item)
    .filter((scholarship) => {
      if (!scholarship?.deadline) return false;
      const deadline = new Date(scholarship.deadline);
      return !Number.isNaN(deadline.getTime()) && deadline >= new Date();
    })
    .sort((left, right) => {
      const leftDeadline = left.deadline ? new Date(left.deadline).getTime() : Number.POSITIVE_INFINITY;
      const rightDeadline = right.deadline ? new Date(right.deadline).getTime() : Number.POSITIVE_INFINITY;
      return leftDeadline - rightDeadline;
    });

  const handleApply = onApply || onApplyClick || (() => {});
  const isApplied = (id) => {
    if (!appliedMap) return false;
    if (typeof appliedMap.has === "function") return appliedMap.has(id);
    if (Array.isArray(appliedMap)) return appliedMap.includes(id);
    return false;
  };

  return (
    <section
      ref={savedRef}
      className="reveal card scroll-mt-24"
      style={{ "--delay": "380ms" }}
      aria-label="Saved Scholarships"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-slate-900">Saved Deadlines</h2>
        <span className="badge bg-accent-50 text-accent-700 border border-accent-200">
          {upcomingSaved.length} Saved
        </span>
      </div>

      {upcomingSaved.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <p className="font-bold text-xs text-slate-700">
            {saved.length === 0 ? "No saved scholarships" : "No upcoming deadlines"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {saved.length === 0
              ? "Bookmark scholarships while browsing to track their deadlines and requirements here."
              : "Deadlines for your saved scholarships have passed or are not available."}
          </p>
          <Link to="/scholarships" className="btn-secondary mt-3 px-3 py-1.5 text-xs">
            Explore Opportunities
          </Link>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {upcomingSaved.slice(0, 5).map((scholarship) => {
            const deadline = deadlineLabel(scholarship.deadline);
            const applied = isApplied(scholarship.id);

            return (
              <li
                key={scholarship.id}
                className="animate-fade-in flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 transition hover:border-slate-300"
              >
                <Link
                  to={`/scholarships/${scholarship.id}`}
                  className="min-w-0 flex-1 hover:text-brand-700"
                >
                  <p className="truncate text-xs font-bold text-slate-900">
                    {scholarship.title}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                    <span>{formatDate(scholarship.deadline)}</span>
                    <span className={`badge text-[10px] ${deadline.className}`}>
                      {deadline.text}
                    </span>
                  </p>
                </Link>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!applied ? (
                    <button
                      type="button"
                      onClick={() => handleApply(scholarship)}
                      className="cursor-pointer rounded-xl bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
                    >
                      Apply
                    </button>
                  ) : (
                    <span className="text-[10px] font-semibold text-emerald-600">
                      Applied
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onRemoveSaved(scholarship)}
                    aria-label={`Remove ${scholarship.title} from saved`}
                    title="Remove from saved"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon path={ICON.close} className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
