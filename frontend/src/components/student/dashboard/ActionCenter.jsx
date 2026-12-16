import { useMemo } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import { ICON } from "./constants";

const TIP_TONES = {
  urgent: {
    box: "border-red-200/90 bg-red-50/50 hover:border-red-300",
    icon: "bg-red-100 text-red-600",
    path: ICON.clock,
    btn: "btn-danger",
  },
  info: {
    box: "border-brand-100 bg-brand-50/40 hover:border-brand-200",
    icon: "bg-brand-100 text-brand-700",
    path: ICON.bolt,
    btn: "btn-primary",
  },
  good: {
    box: "border-emerald-200/90 bg-emerald-50/50 hover:border-emerald-300",
    icon: "bg-emerald-100 text-emerald-700",
    path: ICON.check,
    btn: "btn-primary",
  },
};

export default function ActionCenter({
  items,
  hiddenCount = 0,
  onDismiss = () => {},
  onRestore = () => {},
  profile,
  applications = [],
  recommendations = [],
  onAction = () => {},
}) {
  const resolvedItems = useMemo(() => {
    if (Array.isArray(items)) return items;

    const list = [];

    // Profile completion recommendation
    if (!profile?.university || !profile?.gpa || !profile?.major) {
      list.push({
        key: "complete_profile",
        title: "Complete Academic Profile",
        text: "Add your university, major, and GPA to unlock accurate personalized scholarship matches.",
        tone: "urgent",
        actionLabel: "Update Profile",
        onAction: () => onAction("academic"),
      });
    }

    // First application prompt
    if (applications.length === 0) {
      list.push({
        key: "start_application",
        title: "Explore Matched Scholarships",
        text: "Browse verified scholarships that match your academic eligibility and start your application.",
        tone: "info",
        actionLabel: "Find Scholarships",
        onAction: () => onAction("explore"),
      });
    }

    // Top match prompt
    if (recommendations.length > 0) {
      const topRec = recommendations[0];
      if (topRec.score >= 80) {
        list.push({
          key: `match_${topRec.scholarship?.id || "top"}`,
          title: `High Match: ${topRec.scholarship?.title || "Featured Scholarship"}`,
          text: `You have an ${topRec.score}% match for this opportunity based on your credentials.`,
          tone: "good",
          actionLabel: "View Matches",
          onAction: () => onAction("matches"),
        });
      }
    }

    return list;
  }, [items, profile, applications, recommendations, onAction]);

  const activeItems = resolvedItems || [];

  if (activeItems.length === 0 && hiddenCount === 0) {
    return null;
  }

  return (
    <section className="reveal card" style={{ "--delay": "80ms" }} aria-label="Action Items">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-100 text-accent-700">
            <Icon path={ICON.bolt} className="h-4 w-4" />
          </span>
          <h2 className="font-display text-lg font-bold text-slate-900">Needs Your Attention</h2>
          {activeItems.length > 0 && (
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
              {activeItems.length}
            </span>
          )}
        </div>

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={onRestore}
            className="cursor-pointer text-xs font-semibold text-brand-600 hover:text-brand-800 hover:underline"
          >
            Show {hiddenCount} dismissed item{hiddenCount === 1 ? "" : "s"}
          </button>
        )}
      </div>

      {activeItems.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-emerald-800">
          <Icon path={ICON.check} className="h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-sm font-medium">
            You are all caught up! No urgent actions or pending items require attention.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {activeItems.map((item) => {
            const tone = TIP_TONES[item.tone] || TIP_TONES.info;

            return (
              <li
                key={item.key}
                className={`animate-fade-in flex items-start gap-3.5 rounded-2xl border p-4 transition-all duration-200 ${tone.box}`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}>
                  <Icon path={tone.path} className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.text}</p>

                  <div className="mt-3">
                    {item.to ? (
                      <Link to={item.to} className={`${tone.btn} px-3.5 py-1.5 text-xs`}>
                        {item.actionLabel}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={item.onAction}
                        className={`${tone.btn} px-3.5 py-1.5 text-xs`}
                      >
                        {item.actionLabel}
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDismiss(item.key)}
                  aria-label={`Dismiss: ${item.title}`}
                  title="Dismiss this notification"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-white hover:text-slate-600"
                >
                  <Icon path={ICON.close} className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
