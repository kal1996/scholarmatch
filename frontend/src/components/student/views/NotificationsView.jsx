import { useState, useMemo } from "react";
import { timeAgo, daysLeft } from "../dashboard/constants";

export default function NotificationsView({
  applications = [],
  saved = [],
  recommendations = [],
  onNavigateTab,
  addToast,
}) {
  // Generate intelligent dynamic notifications from live data
  const generatedNotifications = useMemo(() => {
    const list = [];

    // 1. Saved Deadlines Alerts
    saved.forEach((item) => {
      const s = item.scholarship;
      if (!s) return;
      const days = daysLeft(s.deadline);
      if (days >= 0 && days <= 7) {
        list.push({
          id: `deadline-${s.id}`,
          type: "deadline",
          title: `Upcoming Deadline: ${s.title}`,
          message: days === 0 ? "Application closes today! Submit before 23:59." : `Only ${days} days left before applications close.`,
          timestamp: Date.now() - (7 - days) * 3600000,
          read: false,
          actionLabel: "View Scholarship",
          target: "saved",
        });
      }
    });

    // 2. Application status updates
    applications.forEach((app) => {
      const s = app.scholarship;
      if (app.status === "UNDER_REVIEW") {
        list.push({
          id: `status-review-${app.id}`,
          type: "status",
          title: `Application Under Review: ${s?.title || "Scholarship"}`,
          message: `The evaluation committee has begun reviewing your credentials.`,
          timestamp: new Date(app.updatedAt || app.appliedAt).getTime(),
          read: false,
          actionLabel: "View Application",
          target: "applications",
        });
      } else if (app.status === "SHORTLISTED") {
        list.push({
          id: `status-short-${app.id}`,
          type: "status",
          title: `Shortlisted: ${s?.title || "Scholarship"}`,
          message: `Congratulations! You have been shortlisted for the next stage.`,
          timestamp: new Date(app.updatedAt || app.appliedAt).getTime(),
          read: false,
          actionLabel: "View Details",
          target: "applications",
        });
      } else if (app.status === "ACCEPTED") {
        list.push({
          id: `status-accept-${app.id}`,
          type: "status",
          title: `🎉 Scholarship Awarded: ${s?.title || "Scholarship"}`,
          message: `Your application has been accepted! Review award documentation.`,
          timestamp: new Date(app.updatedAt || app.appliedAt).getTime(),
          read: false,
          actionLabel: "View Award",
          target: "applications",
        });
      }
    });

    // 3. High Recommendation Matches
    recommendations.filter((r) => r.score >= 85).slice(0, 2).forEach((rec) => {
      const s = rec.scholarship;
      list.push({
        id: `match-${s.id}`,
        type: "match",
        title: `High Compatibility Match (${rec.score}%): ${s.title}`,
        message: `Your academic profile matches this grant from ${s.provider}.`,
        timestamp: Date.now() - 7200000,
        read: false,
        actionLabel: "Check Match",
        target: "recommendations",
      });
    });

    // Fallback welcome notification if none
    if (list.length === 0) {
      list.push({
        id: "welcome-system",
        type: "system",
        title: "Welcome to ScholarMatch Notifications",
        message: "You will receive real-time alerts for impending deadlines, status milestones, and personalized opportunities here.",
        timestamp: Date.now() - 3600000,
        read: true,
        actionLabel: "Explore Opportunities",
        target: "find-scholarships",
      });
    }

    return list.sort((a, b) => b.timestamp - a.timestamp);
  }, [applications, saved, recommendations]);

  const [notifications, setNotifications] = useState(generatedNotifications);
  const [filter, setFilter] = useState("ALL"); // 'ALL' | 'UNREAD' | 'DEADLINE' | 'STATUS'

  function markAsRead(id) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast("All notifications marked as read.");
  }

  function clearAll() {
    setNotifications([]);
    addToast("Notifications cleared.");
  }

  const filtered = notifications.filter((n) => {
    if (filter === "UNREAD") return !n.read;
    if (filter === "DEADLINE") return n.type === "deadline";
    if (filter === "STATUS") return n.type === "status";
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Header */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">Notifications & Alerts</h2>
              {unreadCount > 0 && (
                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Receive timely updates on scholarship deadlines, application evaluations, and new matches
            </p>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Mark all as read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "ALL" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("UNREAD")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "UNREAD" ? "bg-red-600 text-white" : "bg-red-50 text-red-700 hover:bg-red-100"
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("DEADLINE")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "DEADLINE" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-700 hover:bg-amber-100"
            }`}
          >
            Deadlines
          </button>
          <button
            type="button"
            onClick={() => setFilter("STATUS")}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              filter === "STATUS" ? "bg-sky-600 text-white" : "bg-sky-50 text-sky-700 hover:bg-sky-100"
            }`}
          >
            Status Updates
          </button>
        </div>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">🔔</span>
          <h3 className="text-base font-bold text-slate-900">No notifications</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            You're all caught up! When new scholarship announcements or review updates occur, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`rounded-3xl border p-5 transition flex items-start gap-4 ${
                item.read
                  ? "bg-white border-slate-200/80 opacity-80"
                  : "bg-white border-brand-200 shadow-soft"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 ${
                  item.type === "deadline"
                    ? "bg-amber-100 text-amber-700"
                    : item.type === "status"
                    ? "bg-sky-100 text-sky-700"
                    : item.type === "match"
                    ? "bg-brand-100 text-brand-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.type === "deadline" ? "⏰" : item.type === "status" ? "📄" : item.type === "match" ? "⚡" : "ℹ️"}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className={`text-sm ${item.read ? "font-semibold text-slate-800" : "font-bold text-slate-900"}`}>
                    {item.title}
                  </h4>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {timeAgo(item.timestamp)}
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {item.message}
                </p>

                <div className="mt-3 flex items-center gap-3">
                  {item.target && (
                    <button
                      type="button"
                      onClick={() => {
                        markAsRead(item.id);
                        onNavigateTab(item.target);
                      }}
                      className="text-xs font-bold text-brand-600 hover:text-brand-700"
                    >
                      {item.actionLabel} →
                    </button>
                  )}

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(item.id)}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
