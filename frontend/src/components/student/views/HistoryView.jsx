import { useState, useMemo } from "react";
import { formatDate, formatFunding, downloadApplicationsCsv } from "../dashboard/constants";

export default function HistoryView({ applications = [], onNavigateTab }) {
  const [outcomeFilter, setOutcomeFilter] = useState("ALL"); // 'ALL' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN'

  // Filter completed or historical applications
  const historical = useMemo(() => {
    return applications.filter((app) => {
      if (outcomeFilter === "ALL") return true;
      return app.status === outcomeFilter;
    });
  }, [applications, outcomeFilter]);

  const acceptedCount = applications.filter((a) => a.status === "ACCEPTED").length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;
  const withdrawnCount = applications.filter((a) => a.status === "WITHDRAWN").length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Application History & Outcomes</h2>
            <p className="text-xs text-slate-500">
              Audit log and historical timeline of your scholarship applications and decisions
            </p>
          </div>

          <div className="flex items-center gap-2">
            {applications.length > 0 && (
              <button
                type="button"
                onClick={() => downloadApplicationsCsv(applications)}
                className="btn-secondary text-xs px-3 py-2 flex items-center gap-1.5"
              >
                <span>📥</span> Export History (.csv)
              </button>
            )}
          </div>
        </div>

        {/* Outcome Summary Cards */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block">Awarded</span>
            <span className="text-2xl font-extrabold text-emerald-700">{acceptedCount}</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">Scholarships</span>
          </div>

          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-center">
            <span className="text-[11px] font-bold text-red-800 uppercase tracking-wider block">Unsuccessful</span>
            <span className="text-2xl font-extrabold text-red-700">{rejectedCount}</span>
            <span className="text-[10px] text-red-600 block mt-0.5">Reviewed</span>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Withdrawn</span>
            <span className="text-2xl font-extrabold text-slate-800">{withdrawnCount}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">By Student</span>
          </div>
        </div>

        {/* Outcome Filters */}
        <div className="flex gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setOutcomeFilter("ALL")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              outcomeFilter === "ALL" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All History ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => setOutcomeFilter("ACCEPTED")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              outcomeFilter === "ACCEPTED" ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            Awarded ({acceptedCount})
          </button>
          <button
            type="button"
            onClick={() => setOutcomeFilter("REJECTED")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              outcomeFilter === "REJECTED" ? "bg-red-600 text-white" : "bg-red-50 text-red-700 hover:bg-red-100"
            }`}
          >
            Unsuccessful ({rejectedCount})
          </button>
          <button
            type="button"
            onClick={() => setOutcomeFilter("WITHDRAWN")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              outcomeFilter === "WITHDRAWN" ? "bg-slate-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Withdrawn ({withdrawnCount})
          </button>
        </div>
      </div>

      {/* History Timeline */}
      {historical.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">📜</span>
          <h3 className="text-base font-bold text-slate-900">No application records found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Once applications are submitted and reviewed, your permanent outcome timeline will appear here.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("find-scholarships")}
            className="mt-4 btn-primary text-xs px-4 py-2"
          >
            Search Scholarships
          </button>
        </div>
      ) : (
        <div className="relative pl-6 border-l-2 border-slate-200 space-y-6">
          {historical.map((app, index) => {
            const isAwarded = app.status === "ACCEPTED";
            const isRejected = app.status === "REJECTED";
            const isWithdrawn = app.status === "WITHDRAWN";

            return (
              <div key={app.id} className="relative group">
                {/* Timeline Dot */}
                <div
                  className={`absolute -left-[31px] top-1.5 h-4 w-4 rounded-full border-2 border-white shadow-xs ${
                    isAwarded
                      ? "bg-emerald-500"
                      : isRejected
                      ? "bg-red-500"
                      : isWithdrawn
                      ? "bg-slate-400"
                      : "bg-amber-500"
                  }`}
                />

                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:border-slate-300 transition">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-brand-600 uppercase tracking-wide">
                        {app.scholarship?.provider}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">
                        {app.scholarship?.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Applied on {formatDate(app.appliedAt)} • Decision recorded: {formatDate(app.updatedAt || app.appliedAt)}
                      </p>
                    </div>

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-bold border shrink-0 ${
                        isAwarded
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : isRejected
                          ? "bg-red-50 text-red-700 border-red-200"
                          : isWithdrawn
                          ? "bg-slate-100 text-slate-600 border-slate-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {isAwarded ? "🎉 Awarded" : isRejected ? "Unsuccessful" : isWithdrawn ? "Withdrawn" : "In Progress"}
                    </span>
                  </div>

                  {/* Outcome Note Box */}
                  <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                    <span className="font-bold text-slate-800 block mb-1">Status & Notes:</span>
                    {isAwarded && (
                      <p className="text-emerald-800 font-medium leading-relaxed">
                        Congratulations! Your application was accepted for {formatFunding(app.scholarship || {})}. Please check your email for onboarding instructions from {app.scholarship?.provider}.
                      </p>
                    )}
                    {isRejected && (
                      <p className="text-slate-600 leading-relaxed">
                        The selection committee has concluded reviews for this cycle. We encourage you to explore other matching grants for your qualifications.
                      </p>
                    )}
                    {isWithdrawn && (
                      <p className="text-slate-500 leading-relaxed">
                        This application was withdrawn at your request.
                      </p>
                    )}
                    {!isAwarded && !isRejected && !isWithdrawn && (
                      <p className="text-amber-800 leading-relaxed">
                        Application is actively progressing through the evaluation stages.
                      </p>
                    )}
                  </div>

                  {app.coverLetter && (
                    <div className="mt-3 text-xs text-slate-500 line-clamp-2">
                      <span className="font-bold text-slate-700">Statement: </span>
                      {app.coverLetter}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
