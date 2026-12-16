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

function StatCard({ label, value, hint, icon, tone, onClick, delay = 0 }) {
  const shown = useCountUp(value);

  return (
    <button
      type="button"
      onClick={onClick}
      className="reveal card-hover group flex w-full cursor-pointer items-center gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition-all duration-200 hover:border-slate-300"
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
  stats = {},
  onStatClick,
}) {
  return (
    <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Key Statistics">
      <StatCard
        label="Matched scholarships"
        value={stats.totalMatchedScholarships || 0}
        hint="Personalized for your profile"
        tone="bg-brand-50 text-brand-700"
        icon={ICON.sparkles}
        onClick={() => onStatClick("matches")}
        delay={0}
      />

      <StatCard
        label="High matches"
        value={stats.highMatchScholarships || 0}
        hint="Above 85% match"
        tone="bg-emerald-50 text-emerald-700"
        icon={ICON.bolt}
        onClick={() => onStatClick("highMatches")}
        delay={60}
      />

      <StatCard
        label="Saved scholarships"
        value={stats.savedDeadlines || 0}
        hint="Your bookmarked opportunities"
        tone="bg-amber-50 text-amber-700"
        icon={ICON.bookmark}
        onClick={() => onStatClick("saved")}
        delay={120}
      />

      <StatCard
        label="Deadlines this month"
        value={stats.upcomingDeadlines || 0}
        hint="Opportunities closing soon"
        tone="bg-orange-50 text-orange-700"
        icon={ICON.calendar}
        onClick={() => onStatClick("deadlines")}
        delay={180}
      />
    </section>
  );
}
