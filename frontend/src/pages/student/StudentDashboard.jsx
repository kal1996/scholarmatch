import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";

// Modular Dashboard Components
import DashboardHeader from "../../components/student/dashboard/DashboardHeader";
import DashboardStats from "../../components/student/dashboard/DashboardStats";
import ActionCenter from "../../components/student/dashboard/ActionCenter";
import ApplicationsList from "../../components/student/dashboard/ApplicationsList";
import RecommendationsList from "../../components/student/dashboard/RecommendationsList";
import DocumentsTracker from "../../components/student/dashboard/DocumentsTracker";
import ProfileCompletionCard from "../../components/student/dashboard/ProfileCompletionCard";
import StatusDonut from "../../components/student/dashboard/StatusDonut";
import DeadlineCalendar from "../../components/student/dashboard/DeadlineCalendar";
import SavedDeadlinesCard from "../../components/student/dashboard/SavedDeadlinesCard";
import ApplyModal from "../../components/student/dashboard/ApplyModal";
import ToastStack from "../../components/student/dashboard/ToastStack";

import {
  DEFAULT_DOCUMENTS,
  FILTERS,
  MATCH_FIELDS,
  PROFILE_FIELDS,
  STATUS_TO_FILTER,
  daysLeft,
  formatDate,
  isFilled,
  readError,
} from "../../components/student/dashboard/constants";

function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading your dashboard">
      {/* Top Banner Skeleton */}
      <div className="skeleton h-56 w-full rounded-3xl" />

      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-24 rounded-3xl" />
        ))}
      </div>

      {/* Columns Skeleton */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="skeleton h-96 rounded-3xl" />
          <div className="skeleton h-96 rounded-3xl" />
        </div>
        <div className="space-y-6">
          <div className="skeleton h-56 rounded-3xl" />
          <div className="skeleton h-64 rounded-3xl" />
          <div className="skeleton h-72 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}

function readDismissed(userId) {
  try {
    return JSON.parse(localStorage.getItem(`dismissedTips:${userId}`)) || [];
  } catch {
    return [];
  }
}

function writeDismissed(userId, keys) {
  try {
    localStorage.setItem(`dismissedTips:${userId}`, JSON.stringify(keys));
  } catch {
    // storage not available
  }
}

export default function StudentDashboard() {
  const { user } = useAuth();

  const [data, setData] = useState({
    applications: [],
    saved: [],
    recommendations: [],
    profile: null,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [partialError, setPartialError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [updatedAt, setUpdatedAt] = useState(Date.now());
  const [, setClock] = useState(0);

  // Interaction State
  const [filter, setFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [applyTarget, setApplyTarget] = useState(null);
  const [dismissed, setDismissed] = useState(() => readDismissed(user?.id));

  // Refs for scrolling and saving locks
  const applicationsRef = useRef(null);
  const savedRef = useRef(null);
  const documentsRef = useRef(null);
  const busySaves = useRef(new Set());
  const toastCounter = useRef(0);

  /* ---------- Fetch Dashboard Data ---------- */
  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const results = await Promise.allSettled([
          api.get("/applications"),
          api.get("/saved-scholarships"),
          api.get("/recommendations"),
          api.get("/profile"),
        ]);

        if (cancelled) return;

        const [applicationsResult, savedResult, recommendationsResult, profileResult] = results;

        const isRealFailure = (res) =>
          res.status === "rejected" && res.reason?.response?.status !== 404;

        setData({
          applications:
            applicationsResult.status === "fulfilled"
              ? applicationsResult.value.data.applications || []
              : [],
          saved:
            savedResult.status === "fulfilled"
              ? savedResult.value.data.savedScholarships || []
              : [],
          recommendations:
            recommendationsResult.status === "fulfilled"
              ? recommendationsResult.value.data.recommendations || []
              : [],
          profile:
            profileResult.status === "fulfilled"
              ? profileResult.value.data.profile || null
              : null,
        });

        setPartialError(results.some(isRealFailure));
        setUpdatedAt(Date.now());
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Keep "Updated X minutes ago" ticking
  useEffect(() => {
    const timer = setInterval(() => setClock((tick) => tick + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  function handleRefresh() {
    setRefreshing(true);
    setReloadKey((k) => k + 1);
  }

  function handleRetry() {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }

  /* ---------- Toast System ---------- */
  function dismissToast(id) {
    setToasts((current) => current.filter((t) => t.id !== id));
  }

  function addToast(message, options = {}) {
    toastCounter.current += 1;
    const id = toastCounter.current;
    setToasts((current) => [...current.slice(-2), { id, message, type: "info", ...options }]);
    setTimeout(() => dismissToast(id), options.actionLabel ? 7000 : 4500);
  }

  /* ---------- Actions ---------- */
  function isSaved(scholarshipId) {
    return data.saved.some((item) => item.scholarship?.id === scholarshipId);
  }

  async function saveScholarship(scholarship, quiet = false) {
    if (busySaves.current.has(scholarship.id)) return;
    busySaves.current.add(scholarship.id);

    // Optimistic UI update
    setData((current) => ({
      ...current,
      saved: [{ scholarship }, ...current.saved],
    }));

    try {
      await api.post("/saved-scholarships", { scholarshipId: scholarship.id });
      if (!quiet) addToast(`Saved "${scholarship.title}" to deadlines`);
    } catch (err) {
      if (err.response?.status !== 409) {
        setData((current) => ({
          ...current,
          saved: current.saved.filter((item) => item.scholarship?.id !== scholarship.id),
        }));
        addToast(readError(err, "Could not save scholarship."), { type: "error" });
      }
    } finally {
      busySaves.current.delete(scholarship.id);
    }
  }

  async function removeSaved(scholarship) {
    if (busySaves.current.has(scholarship.id)) return;
    busySaves.current.add(scholarship.id);

    const previous = data.saved;
    setData((current) => ({
      ...current,
      saved: current.saved.filter((item) => item.scholarship?.id !== scholarship.id),
    }));

    try {
      await api.delete(`/saved-scholarships/${scholarship.id}`);
      addToast(`Removed "${scholarship.title}" from saved`, {
        actionLabel: "Undo",
        onAction: () => saveScholarship(scholarship, true),
      });
    } catch (err) {
      setData((current) => ({ ...current, saved: previous }));
      addToast(readError(err, "Could not remove scholarship."), { type: "error" });
    } finally {
      busySaves.current.delete(scholarship.id);
    }
  }

  function toggleSaved(scholarship) {
    if (isSaved(scholarship.id)) {
      removeSaved(scholarship);
    } else {
      saveScholarship(scholarship);
    }
  }

  async function withdrawApplication(id) {
    try {
      const response = await api.put(`/applications/${id}`, { status: "WITHDRAWN" });
      const updated = response.data.application;

      setData((current) => ({
        ...current,
        applications: current.applications.map((app) =>
          app.id === id ? { ...app, status: updated?.status || "WITHDRAWN" } : app
        ),
      }));
      addToast("Application has been successfully withdrawn.");
      return true;
    } catch (err) {
      addToast(readError(err, "Could not withdraw this application."), { type: "error" });
      return false;
    }
  }

  async function saveCoverLetter(id, coverLetter) {
    try {
      const response = await api.put(`/applications/${id}`, { coverLetter });
      const updated = response.data.application;

      setData((current) => ({
        ...current,
        applications: current.applications.map((app) =>
          app.id === id
            ? { ...app, coverLetter: updated?.coverLetter ?? coverLetter }
            : app
        ),
      }));
      addToast("Cover letter updated successfully.");
      return true;
    } catch (err) {
      addToast(readError(err, "Could not update cover letter."), { type: "error" });
      return false;
    }
  }

  async function submitApplication(scholarship, coverLetter) {
    try {
      const response = await api.post("/applications", {
        scholarshipId: scholarship.id,
        coverLetter: coverLetter || undefined,
      });
      const created = response.data.application;

      setData((current) => ({
        ...current,
        applications: [
          { ...created, scholarship: created.scholarship || scholarship },
          ...current.applications,
        ],
      }));
      addToast(`Application submitted for "${scholarship.title}"!`);
      return true;
    } catch (err) {
      if (err.response?.status === 409) {
        addToast("You have already applied for this scholarship.", { type: "error" });
        handleRefresh();
        return true;
      }
      addToast(readError(err, "Could not submit your application."), { type: "error" });
      return false;
    }
  }

  function dismissTip(key) {
    const next = [...dismissed, key];
    setDismissed(next);
    writeDismissed(user?.id, next);
  }

  function restoreTips() {
    setDismissed([]);
    writeDismissed(user?.id, []);
  }

  function scrollToRef(ref) {
    ref.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  function handleFilterSelect(key) {
    setFilter(key);
    setExpandedId(null);
    scrollToRef(applicationsRef);
  }

  function openApplication(id) {
    setFilter("ALL");
    setExpandedId(id);
    scrollToRef(applicationsRef);
  }

  /* ---------- Derived State ---------- */
  const { applications, saved, recommendations, profile } = data;

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((item) => [item.key, applications.filter(item.match).length])),
    [applications]
  );

  const appliedMap = useMemo(
    () => new Map(applications.map((app) => [app.scholarship?.id, app])),
    [applications]
  );

  const missingMatchFields = useMemo(
    () =>
      PROFILE_FIELDS.filter(
        (field) => MATCH_FIELDS.includes(field.key) && !(profile && isFilled(profile[field.key]))
      ),
    [profile]
  );

  // Deadlines for the calendar
  const calendarEvents = useMemo(() => {
    return [
      ...applications
        .filter((app) => app.status === "PENDING" || app.status === "UNDER_REVIEW")
        .map((app) => ({ type: "applied", scholarship: app.scholarship })),
      ...saved
        .map((item) => item.scholarship)
        .filter((s) => s && !appliedMap.has(s.id))
        .map((scholarship) => ({ type: "saved", scholarship })),
    ];
  }, [applications, saved, appliedMap]);

  // Action Center Items
  const closingSoon = useMemo(() => {
    return [...saved.map((i) => i.scholarship), ...recommendations.map((i) => i.scholarship)]
      .filter((s, idx, arr) => s && arr.findIndex((other) => other?.id === s.id) === idx)
      .filter((s) => !appliedMap.has(s.id) && daysLeft(s.deadline) >= 0 && daysLeft(s.deadline) <= 7)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  }, [saved, recommendations, appliedMap]);

  const allTips = useMemo(() => {
    return [
      ...closingSoon.map((s) => {
        const days = daysLeft(s.deadline);
        return {
          key: `deadline-${s.id}`,
          tone: "urgent",
          title: `${s.title} closes ${days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}`,
          text: "Deadline approaching rapidly. Complete your application now.",
          actionLabel: "Quick Apply",
          onAction: () => setApplyTarget(s),
        };
      }),
      ...applications
        .filter((app) => app.status === "PENDING" && !app.coverLetter && daysLeft(app.scholarship?.deadline) >= 0)
        .map((app) => ({
          key: `letter-${app.id}`,
          tone: "info",
          title: `Add a cover letter to ${app.scholarship?.title}`,
          text: `Strengthen your submission before ${formatDate(app.scholarship?.deadline)}.`,
          actionLabel: "Open Application",
          onAction: () => openApplication(app.id),
        })),
      ...applications
        .filter((app) => app.status === "ACCEPTED")
        .map((app) => ({
          key: `accepted-${app.id}`,
          tone: "good",
          title: `Congratulations! Accepted to ${app.scholarship?.title}`,
          text: "Your application was approved by the scholarship provider.",
          actionLabel: "View Scholarship",
          to: `/scholarships/${app.scholarship?.id}`,
        })),
      ...(missingMatchFields.length > 0
        ? [
            {
              key: `profile-${missingMatchFields.map((f) => f.key).join("-")}`,
              tone: "info",
              title: "Enhance your recommendation score",
              text: `Add your ${missingMatchFields.map((f) => f.label.toLowerCase()).join(", ")} to your profile.`,
              actionLabel: "Complete Profile",
              to: "/student/profile",
            },
          ]
        : []),
    ];
  }, [closingSoon, applications, missingMatchFields]);

  const visibleTips = allTips.filter((tip) => !dismissed.includes(tip.key));
  const shownTips = visibleTips.slice(0, 4);
  const hiddenTipCount = allTips.length - visibleTips.length;

  return (
    <main className="container-page py-8">
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Header Banner */}
          <DashboardHeader
            user={user}
            profile={profile}
            applicationsCount={applications.length}
            recommendationsCount={recommendations.length}
            refreshing={refreshing}
            updatedAt={updatedAt}
            onRefresh={handleRefresh}
          />

          {/* Connection Error Banner */}
          {partialError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-800 sm:text-sm"
            >
              <span>Some scholarship data could not be reached. Ensure your backend server is online.</span>
              <button
                type="button"
                onClick={handleRetry}
                className="btn-secondary px-3.5 py-1 text-xs"
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* Action Center (Needs Your Attention) */}
          <ActionCenter
            items={shownTips}
            hiddenCount={hiddenTipCount}
            onDismiss={dismissTip}
            onRestore={restoreTips}
          />

          {/* Stats Bar */}
          <DashboardStats
            counts={counts}
            savedCount={saved.length}
            documentsReadyCount={DEFAULT_DOCUMENTS.length}
            totalDocuments={DEFAULT_DOCUMENTS.length}
            activeFilter={filter}
            onSelectFilter={handleFilterSelect}
            onScrollToSaved={() => scrollToRef(savedRef)}
            onScrollToDocs={() => scrollToRef(documentsRef)}
          />

          {/* Main 2-Column Layout */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Primary Column (2 cols) */}
            <div className="space-y-6 lg:col-span-2">
              {/* Applications List */}
              <ApplicationsList
                applications={applications}
                filter={filter}
                onSelectFilter={(k) => setFilter(k)}
                expandedId={expandedId}
                onToggleExpand={(id) => setExpandedId(expandedId === id ? null : id)}
                onWithdraw={withdrawApplication}
                onSaveLetter={saveCoverLetter}
                applicationsRef={applicationsRef}
              />

              {/* Recommended Scholarships */}
              <RecommendationsList
                recommendations={recommendations}
                profile={profile}
                isSaved={isSaved}
                onToggleSaved={toggleSaved}
                appliedMap={appliedMap}
                onApply={(s) => setApplyTarget(s)}
              />

              {/* Application Materials / Documents Checklist */}
              <DocumentsTracker userId={user?.id} documentsRef={documentsRef} />
            </div>

            {/* Right Secondary Column (1 col) */}
            <div className="space-y-6">
              {/* Profile Completion Ring */}
              <ProfileCompletionCard profile={profile} />

              {/* Application Status Donut */}
              {applications.length > 0 && (
                <StatusDonut
                  applications={applications}
                  onSelectFilter={(statusKey) => {
                    handleFilterSelect(STATUS_TO_FILTER[statusKey] || "ALL");
                  }}
                />
              )}

              {/* Deadline Calendar */}
              <DeadlineCalendar events={calendarEvents} />

              {/* Saved Deadlines */}
              <SavedDeadlinesCard
                saved={saved}
                appliedMap={appliedMap}
                onApply={(s) => setApplyTarget(s)}
                onRemoveSaved={removeSaved}
                savedRef={savedRef}
              />
            </div>
          </div>
        </div>
      )}

      {/* Quick Apply Modal */}
      {applyTarget && (
        <ApplyModal
          scholarship={applyTarget}
          onClose={() => setApplyTarget(null)}
          onSubmit={submitApplication}
        />
      )}

      {/* Floating Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </main>
  );
}
