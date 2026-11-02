import { useState } from "react";
import { STATUS, STATUS_COLORS } from "./constants";

export default function StatusDonut({ applications, onSelectFilter }) {
  const [hover, setHover] = useState(null);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const total = applications.length;

  const entries = Object.keys(STATUS)
    .map((key) => ({
      key,
      count: applications.filter((app) => app.status === key).length,
    }))
    .filter((entry) => entry.count > 0);

  let offset = 0;

  return (
    <section className="reveal card" style={{ "--delay": "300ms" }} aria-label="Application Status Breakdown">
      <h2 className="mb-4 font-display text-lg font-bold text-slate-900">Application Status</h2>

      <div className="flex items-center gap-5">
        <div className="relative h-28 w-28 shrink-0">
          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 90 90" aria-hidden="true">
            <circle cx="45" cy="45" r={radius} fill="none" strokeWidth="10" className="stroke-slate-100" />

            {entries.map((entry) => {
              const length = (entry.count / total) * circumference;
              const segment = (
                <circle
                  key={entry.key}
                  cx="45"
                  cy="45"
                  r={radius}
                  fill="none"
                  stroke={STATUS_COLORS[entry.key]}
                  strokeWidth={hover === entry.key ? 13 : 10}
                  strokeDasharray={`${Math.max(length - 2, 0)} ${circumference}`}
                  strokeDashoffset={-offset}
                  className="transition-all duration-300"
                />
              );

              offset += length;
              return segment;
            })}
          </svg>

          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-extrabold text-slate-900">{total}</span>
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total</span>
          </span>
        </div>

        {total === 0 ? (
          <p className="text-xs text-slate-400">Applications will appear here once submitted.</p>
        ) : (
          <ul className="min-w-0 flex-1 space-y-1.5">
            {entries.map((entry) => (
              <li key={entry.key}>
                <button
                  type="button"
                  onClick={() => onSelectFilter(entry.key)}
                  onMouseEnter={() => setHover(entry.key)}
                  onMouseLeave={() => setHover(null)}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1 text-left text-xs transition hover:bg-slate-50"
                  title={`Filter by ${STATUS[entry.key].label}`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[entry.key] }}
                  />
                  <span className="flex-1 font-medium text-slate-600 truncate">
                    {STATUS[entry.key].label}
                  </span>
                  <span className="font-bold text-slate-900">{entry.count}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
