import { formatFunding, deadlineLabel, formatDate } from "../dashboard/constants";

export default function SavedView({
  saved = [],
  applications = [],
  onApplyClick,
  onRemoveSaved,
  onNavigateTab,
}) {
  const applicationsByScholarship = new Map(
    applications.map((application) => [application.scholarshipId, application])
  );
  const appliedCount = applications.filter((application) =>
    ["PENDING", "SUBMITTED", "UNDER_REVIEW", "ACCEPTED", "APPROVED"].includes(application.status)
  ).length;
  const awardedCount = applications.filter((application) =>
    ["ACCEPTED", "APPROVED"].includes(application.status)
  ).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">Saved Scholarships</h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {saved.length} Bookmarked
            </span>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-700">
              {appliedCount} Applied
            </span>
            {awardedCount > 0 && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                {awardedCount} Awarded
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Keep track of favorite opportunities and prepare submissions before upcoming deadlines
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab("find-scholarships")}
          className="btn-primary text-xs px-4 py-2 shrink-0"
        >
          + Browse More Scholarships
        </button>
      </div>

      {/* Saved Cards */}
      {saved.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">⭐</span>
          <h3 className="text-base font-bold text-slate-900">No saved scholarships yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click the star or bookmark icon on any scholarship to pin it here and track its deadline.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("find-scholarships")}
            className="mt-4 btn-primary text-xs px-5 py-2.5"
          >
            Find Scholarships
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {saved.map((item) => {
            const s = item.scholarship;
            if (!s) return null;
            const dLabel = deadlineLabel(s.deadline);
            const application = applicationsByScholarship.get(s.id);
            const status = application?.status;
            const statusLabel =
              status === "ACCEPTED" || status === "APPROVED"
                ? "Awarded"
                : status
                  ? "Applied"
                  : "Saved";
            const statusClass =
              statusLabel === "Awarded"
                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                : statusLabel === "Applied"
                  ? "bg-blue-100 text-blue-700 border-blue-200"
                  : "bg-amber-100 text-amber-700 border-amber-200";

            return (
              <div
                key={s.id}
                className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-soft hover:border-amber-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-brand-600 truncate">{s.provider}</span>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border shrink-0 ${dLabel.className}`}>
                        {dLabel.text}
                      </span>
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border shrink-0 ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                    {s.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                    {s.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="chip">📍 {s.country || "Global"}</span>
                    <span className="chip">🎓 {s.degreeLevel || "Any Degree"}</span>
                    {s.minimumGPA && <span className="chip">Min GPA: {s.minimumGPA}</span>}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-4">
                  <div>
                    <span className="text-[11px] text-slate-400 block font-medium">Funding & Deadline</span>
                    <span className="text-xs font-bold text-slate-900">{formatFunding(s)}</span>
                    <span className="text-[10px] text-slate-500 block">Due {formatDate(s.deadline)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(s)}
                      className="text-xs font-semibold text-slate-400 hover:text-red-600 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-red-200 transition"
                      title="Remove from saved"
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      onClick={() => onApplyClick(s)}
                      className="btn-primary text-xs px-4 py-1.5"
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
    </div>
  );
}
