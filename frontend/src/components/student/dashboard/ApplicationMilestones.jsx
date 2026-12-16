import Icon from "./Icon";
import { ICON, formatDate } from "./constants";

export default function ApplicationMilestones({
  application,
  status: propStatus,
  appliedAt: propAppliedAt,
  scholarship: propScholarship,
}) {
  const status = application?.status || propStatus || "PENDING";
  const appliedAt = application?.appliedAt || propAppliedAt || new Date().toISOString();
  const scholarship = application?.scholarship || propScholarship || {};

  if (status === "WITHDRAWN") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-600">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-500">
          <Icon path={ICON.close} className="h-4 w-4" />
        </span>
        <div>
          <p className="font-semibold text-xs text-slate-800">Application Withdrawn</p>
          <p className="text-xs text-slate-500">
            You withdrew this application. You may apply again if the scholarship deadline has not passed.
          </p>
        </div>
      </div>
    );
  }

  const isAccepted = status === "ACCEPTED";
  const isRejected = status === "REJECTED";
  const isDecided = isAccepted || isRejected;

  const steps = [
    {
      id: "submitted",
      title: "Submitted",
      subtitle: formatDate(appliedAt),
      state: "done",
    },
    {
      id: "review",
      title: "Under Review",
      subtitle: isDecided ? "Completed" : status === "UNDER_REVIEW" ? "In Progress" : "Pending Queue",
      state: isDecided ? "done" : status === "UNDER_REVIEW" ? "current" : "upcoming",
    },
    {
      id: "decision",
      title: isAccepted ? "Accepted" : isRejected ? "Rejected" : "Decision",
      subtitle: isAccepted ? "Congratulations!" : isRejected ? "Not Selected" : "Awaiting Result",
      state: isAccepted ? "accepted" : isRejected ? "rejected" : "upcoming",
    },
  ];

  const stateStyles = {
    done: {
      badge: "bg-brand-600 text-white shadow-sm ring-4 ring-brand-100",
      line: "bg-brand-600",
      text: "text-slate-900 font-bold",
    },
    current: {
      badge: "bg-sky-600 text-white shadow-sm ring-4 ring-sky-100 animate-pulse",
      line: "bg-slate-200",
      text: "text-sky-700 font-bold",
    },
    accepted: {
      badge: "bg-emerald-600 text-white shadow-sm ring-4 ring-emerald-100",
      line: "bg-emerald-500",
      text: "text-emerald-700 font-bold",
    },
    rejected: {
      badge: "bg-red-600 text-white shadow-sm ring-4 ring-red-100",
      line: "bg-red-400",
      text: "text-red-700 font-bold",
    },
    upcoming: {
      badge: "bg-slate-100 text-slate-400 border border-slate-300",
      line: "bg-slate-200",
      text: "text-slate-400 font-medium",
    },
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
      <p className="mb-4 text-xs font-bold tracking-wider text-slate-500 uppercase">
        Application Progress Timeline
      </p>

      <ol className="flex items-center justify-between" aria-label="Application Milestone Progress">
        {steps.map((step, index) => {
          const style = stateStyles[step.state];
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step.id}
              className={`relative flex flex-col items-center text-center ${
                !isLast ? "flex-1" : ""
              }`}
            >
              {/* Connecting Line */}
              {!isLast && (
                <div
                  className={`absolute top-4 left-1/2 -z-0 h-0.5 w-full -translate-y-1/2 transition-colors duration-500 ${
                    steps[index + 1].state !== "upcoming" ? "bg-brand-600" : "bg-slate-200"
                  }`}
                />
              )}

              {/* Step Circle */}
              <div
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${style.badge}`}
              >
                {step.state === "done" && <Icon path={ICON.check} className="h-4 w-4" />}
                {step.state === "accepted" && <Icon path={ICON.check} className="h-4 w-4" />}
                {step.state === "rejected" && <Icon path={ICON.close} className="h-4 w-4" />}
                {step.state === "current" && (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
                {step.state === "upcoming" && <span>{index + 1}</span>}
              </div>

              {/* Step Labels */}
              <div className="mt-2.5">
                <p className={`text-xs ${style.text}`}>{step.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{step.subtitle}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
