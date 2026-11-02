import { useEffect, useState } from "react";
import Icon from "./Icon";
import { ICON } from "./constants";

function useCountUp(target, duration = 650) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));

      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function StatCard({ label, value, hint, icon, tone, active, onClick, delay = 0 }) {
  const shown = useCountUp(value);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`reveal card-hover group flex w-full cursor-pointer items-center gap-4 rounded-3xl border bg-white p-5 text-left shadow-sm transition-all duration-200 ${
        active
          ? "border-brand-500 ring-2 ring-brand-400/30 shadow-md"
          : "border-slate-200/80 hover:border-slate-300"
      }`}
      style={{ "--delay": `${delay}ms` }}
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${tone}`}
      >
        <Icon path={icon} className="h-6 w-6" />
      </span>

      <div className="min-w-0 flex-1">
        <span className="block font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {shown}
        </span>
        <span className="block truncate text-sm font-semibold text-slate-700">{label}</span>
        <span className="block truncate text-xs text-slate-400">{hint}</span>
      </div>
    </button>
  );
}

export default function DashboardStats({
  counts,
  savedCount,
  documentsReadyCount,
  totalDocuments,
  activeFilter,
  onSelectFilter,
  onScrollToSaved,
  onScrollToDocs,
}) {
  return (
    <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Key Statistics">
      <StatCard
        label="Applications"
        value={counts.ALL || 0}
        hint="Click to filter all"
        tone="bg-brand-50 text-brand-700"
        icon={ICON.document}
        active={activeFilter === "ALL"}
        onClick={() => onSelectFilter("ALL")}
        delay={0}
      />

      <StatCard
        label="In Review"
        value={counts.IN_REVIEW || 0}
        hint="Pending decision"
        tone="bg-sky-50 text-sky-700"
        icon={ICON.clock}
        active={activeFilter === "IN_REVIEW"}
        onClick={() => onSelectFilter("IN_REVIEW")}
        delay={60}
      />

      <StatCard
        label="Accepted"
        value={counts.ACCEPTED || 0}
        hint="Awards & offers"
        tone="bg-emerald-50 text-emerald-700"
        icon={ICON.check}
        active={activeFilter === "ACCEPTED"}
        onClick={() => onSelectFilter("ACCEPTED")}
        delay={120}
      />

      <StatCard
        label="Saved"
        value={savedCount || 0}
        hint="Tracked deadlines"
        tone="bg-accent-50 text-accent-600"
        icon={ICON.bookmark}
        active={false}
        onClick={onScrollToSaved}
        delay={180}
      />
    </section>
  );
}
