import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { ICON, dateKey, daysLeft, deadlineLabel, formatDate } from "./constants";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function DeadlineCalendar({
  events,
  saved = [],
  applications = [],
  onSelectDate,
}) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedKey, setSelectedKey] = useState(null);

  // Normalize events list from either `events` prop or `saved` + `applications`
  const calendarEvents = Array.isArray(events)
    ? events
    : [
        ...saved.map((item) => ({
          type: "saved",
          scholarship: item?.scholarship || item,
        })),
        ...applications.map((app) => ({
          type: "applied",
          scholarship: app?.scholarship || app,
        })),
      ];

  const byDay = {};
  calendarEvents.forEach((event) => {
    if (event?.scholarship?.deadline) {
      const key = dateKey(event.scholarship.deadline);
      byDay[key] = [...(byDay[key] || []), event];
    }
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = dateKey(today);

  const cells = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const upcoming = calendarEvents
    .filter((e) => e?.scholarship?.deadline && daysLeft(e.scholarship.deadline) >= 0)
    .sort((a, b) => new Date(a.scholarship.deadline) - new Date(b.scholarship.deadline))
    .slice(0, 3);

  const listed = selectedKey ? byDay[selectedKey] || [] : upcoming;

  const selectedDate = selectedKey
    ? (() => {
        const [y, m, d] = selectedKey.split("-").map(Number);
        return new Date(y, m, d);
      })()
    : null;

  function changeMonth(step) {
    setViewMonth(new Date(year, month + step, 1));
    setSelectedKey(null);
  }

  function goToToday() {
    setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedKey(null);
  }

  return (
    <section className="reveal card" style={{ "--delay": "340ms" }} aria-label="Deadline Calendar">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-slate-900">Deadline Calendar</h2>
        <button
          type="button"
          onClick={goToToday}
          className="cursor-pointer text-xs font-bold text-brand-600 hover:underline"
        >
          Today
        </button>
      </div>

      {/* Month Navigator */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
        >
          <Icon path={ICON.left} className="h-4 w-4" />
        </button>

        <p className="font-bold text-xs text-slate-800">
          {viewMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </p>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
        >
          <Icon path={ICON.right} className="h-4 w-4" />
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="pb-1 text-[10px] font-bold text-slate-400">
            {wd}
          </span>
        ))}

        {cells.map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} />;

          const key = `${year}-${month}-${day}`;
          const items = byDay[key];
          const selected = selectedKey === key;
          const isToday = key === todayKey;

          return (
            <button
              key={key}
              type="button"
              disabled={!items}
              onClick={() => setSelectedKey(selected ? null : key)}
              aria-pressed={items ? selected : undefined}
              className={`relative flex h-8 items-center justify-center rounded-xl text-xs font-semibold transition ${
                selected
                  ? "bg-brand-600 font-bold text-white shadow-sm"
                  : items
                    ? "cursor-pointer font-bold text-slate-900 hover:bg-brand-50"
                    : "text-slate-400"
              } ${isToday && !selected ? "ring-2 ring-brand-300" : ""}`}
            >
              {day}
              {items && (
                <span className="absolute bottom-1 flex gap-0.5">
                  {items.some((item) => item.type === "applied") && (
                    <i className={`h-1.5 w-1.5 rounded-full ${selected ? "bg-white" : "bg-brand-600"}`} />
                  )}
                  {items.some((item) => item.type === "saved") && (
                    <i className={`h-1.5 w-1.5 rounded-full ${selected ? "bg-amber-200" : "bg-accent-500"}`} />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex gap-4 text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5 font-medium">
          <i className="h-2 w-2 rounded-full bg-brand-600" /> Applied Deadline
        </span>
        <span className="flex items-center gap-1.5 font-medium">
          <i className="h-2 w-2 rounded-full bg-accent-500" /> Saved Deadline
        </span>
      </div>

      {/* List */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          {selectedDate
            ? `Deadlines on ${selectedDate.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
            : "Upcoming Deadlines"}
        </p>

        {listed.length === 0 ? (
          <p className="mt-2 text-xs text-slate-400">
            {selectedDate
              ? "No scholarship deadlines on this day."
              : "No upcoming deadlines. Save or apply to scholarships to view them here."}
          </p>
        ) : (
          <ul className="mt-2.5 space-y-2">
            {listed.map((item) => {
              const deadline = deadlineLabel(item.scholarship.deadline);
              return (
                <li key={`${item.type}-${item.scholarship.id}`}>
                  <Link
                    to={`/scholarships/${item.scholarship.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-2.5 transition hover:border-brand-300 hover:bg-brand-50/30"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {item.scholarship.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {item.type === "applied" ? "Applied" : "Saved"} • {formatDate(item.scholarship.deadline)}
                      </p>
                    </div>
                    <span className={`badge shrink-0 text-[10px] ${deadline.className}`}>
                      {deadline.text}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
