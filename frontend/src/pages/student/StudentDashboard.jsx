import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { LogOut } from "lucide-react";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";

// Next-Gen Student Workspace Components
import FloatingTopNav from "../../components/student/nextgen/FloatingTopNav";
import CommandSearchModal from "../../components/student/nextgen/CommandSearchModal";
import BentoHeroSection from "../../components/student/nextgen/BentoHeroSection";
import DiscoveryFeed from "../../components/student/nextgen/DiscoveryFeed";
import ScholarshipDrawer from "../../components/student/nextgen/ScholarshipDrawer";
import ReadinessPreviewDrawer from "../../components/student/nextgen/ReadinessPreviewDrawer";
import {
  DEMO_SCHOLARSHIPS,
  DEMO_STUDENT_PROFILE,
  computeMatchBreakdown,
} from "../../components/student/nextgen/mockStudentData";

// Secondary Views
import ProfileView from "../../components/student/views/ProfileView";
import StudentProfileVerificationView from "../../components/student/views/StudentProfileVerificationView";
import SavedView from "../../components/student/views/SavedView";
import ApplicationsView from "../../components/student/views/ApplicationsView";
import HistoryView from "../../components/student/views/HistoryView";
import NotificationsView from "../../components/student/views/NotificationsView";
import SettingsView from "../../components/student/views/SettingsView";

import ToastStack from "../../components/student/dashboard/ToastStack";
import { STUDENT_SIDEBAR_MENU, readError } from "../../components/student/dashboard/constants";

function LoadingSkeleton() {
  return (
    <div
      className="space-y-6 animate-pulse"
      aria-busy="true"
      aria-label="Loading your ScholarMatch workspace"
    >
      <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-72 rounded-3xl bg-slate-200/70 dark:bg-slate-800 lg:col-span-7" />
          <div className="h-72 rounded-3xl bg-slate-200/55 dark:bg-slate-800 lg:col-span-5" />
      </div>
      <div className="h-14 rounded-3xl bg-slate-200/55 dark:bg-slate-800" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-80 rounded-3xl bg-slate-200/55 dark:bg-slate-800" />
        ))}
      </div>
    </div>
  );
}

const STUDENT_TAB_ROUTES = {
  overview: "/student/dashboard",
  profile: "/student/profile",
  academic: "/student/academic",
  "find-scholarships": "/student/scholarships",
  recommendations: "/student/matches",
  saved: "/student/saved",
  applications: "/student/applications",
  history: "/student/history",
  notifications: "/student/notifications",
  documents: "/student/documents",
  settings: "/student/settings",
};

const ROUTE_PATH_TO_TAB = {
  "/student/dashboard": "overview",
  "/student": "overview",
  "/student/profile": "profile",
  "/student/academic": "academic",
  "/student/scholarships": "find-scholarships",
  "/student/matches": "recommendations",
  "/student/saved": "saved",
  "/student/applications": "applications",
  "/student/history": "history",
  "/student/notifications": "notifications",
  "/student/documents": "documents",
  "/student/settings": "settings",
};

export default function StudentDashboard({ initialTab: propInitialTab }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeTab = useMemo(() => {
    const cleanPath = location.pathname.replace(/\/+$/, "");
    if (ROUTE_PATH_TO_TAB[cleanPath]) {
      if (cleanPath === "/student/dashboard") {
        const tabParam = searchParams.get("tab");
        if (tabParam && STUDENT_SIDEBAR_MENU.some((item) => item.id === tabParam)) {
          return tabParam;
        }
      }
      return ROUTE_PATH_TO_TAB[cleanPath];
    }

    const tabParam = searchParams.get("tab");
    if (tabParam && STUDENT_SIDEBAR_MENU.some((item) => item.id === tabParam)) {
      return tabParam;
    }

    return propInitialTab || "overview";
  }, [location.pathname, searchParams, propInitialTab]);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [drawerScholarship, setDrawerScholarship] = useState(null);
  const [readinessDrawer, setReadinessDrawer] = useState({ open: false, focus: "overview" });

  function handleSelectTab(tabId) {
    const targetRoute = STUDENT_TAB_ROUTES[tabId] || "/student/dashboard";
    navigate(targetRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Dashboard Data State
  const [data, setData] = useState({
    applications: [],
    saved: [],
    recommendations: [],
    documents: [],
    profile: null,
    allScholarships: [],
    demoFallback: false,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Interaction State
  const [toasts, setToasts] = useState([]);
  const [scholarshipSearch, setScholarshipSearch] = useState("");
  const toastCounter = useRef(0);
  const busySaves = useRef(new Set());

  /* ---------- Cmd+K / Ctrl+K Global Shortcut ---------- */
  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* ---------- Fetch Dashboard Data (Express + Prisma API with resilient fallback) ---------- */
  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const results = await Promise.allSettled([
          api.get("/applications"),
          api.get("/saved-scholarships"),
          api.get("/recommendations"),
          api.get("/student/profile"),
          api.get("/scholarships"),
          api.get("/documents"),
        ]);

        if (cancelled) return;

        const [
          applicationsResult,
          savedResult,
          recommendationsResult,
          profileResult,
          scholarshipsResult,
          documentsResult,
        ] = results;

        const apiScholarships =
          scholarshipsResult.status === "fulfilled"
            ? scholarshipsResult.value.data.scholarships || []
            : [];
        const apiRecommendations =
          recommendationsResult.status === "fulfilled"
            ? recommendationsResult.value.data.recommendations || []
            : [];
        const apiProfile =
          profileResult.status === "fulfilled"
            ? profileResult.value.data.profile || null
            : null;
        const apiApplications =
          applicationsResult.status === "fulfilled"
            ? applicationsResult.value.data.applications || []
            : [];
        const apiSaved =
          savedResult.status === "fulfilled"
            ? savedResult.value.data.savedScholarships || []
            : [];
        const apiDocuments =
          documentsResult.status === "fulfilled"
            ? documentsResult.value.data.documents || []
            : [];

        const backendUnavailable =
          scholarshipsResult.status === "rejected" && profileResult.status === "rejected";

        const scholarships =
          apiScholarships.length > 0 || !backendUnavailable
            ? apiScholarships
            : DEMO_SCHOLARSHIPS;
        const profile = apiProfile || (backendUnavailable ? DEMO_STUDENT_PROFILE : null);

        const recommendations =
          apiRecommendations.length > 0
            ? apiRecommendations
            : scholarships.map((s) => {
                const b = computeMatchBreakdown(profile || DEMO_STUDENT_PROFILE, s);
                return {
                  scholarship: s,
                  score: b.score,
                  reasons: b.whyPills,
                };
              });

        setData({
          applications: apiApplications,
          saved: apiSaved,
          recommendations,
          profile,
          documents: apiDocuments,
          allScholarships: scholarships.length > 0 ? scholarships : DEMO_SCHOLARSHIPS,
          demoFallback: backendUnavailable,
        });
      } catch (err) {
        console.error("Dashboard data load error:", err);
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

  function handleRefresh() {
    setRefreshing(true);
    setReloadKey((k) => k + 1);
  }

  /* ---------- Toast System ---------- */
  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, options = {}) => {
      toastCounter.current += 1;
      const id = toastCounter.current;
      setToasts((current) => [...current.slice(-2), { id, message, type: "info", ...options }]);
      setTimeout(() => dismissToast(id), options.actionLabel ? 7000 : 4200);
    },
    [dismissToast]
  );

  /* ---------- Computed Match Helpers ---------- */
  const recommendationMap = useMemo(
    () => new Map(data.recommendations.map((rec) => [rec.scholarship?.id, rec])),
    [data.recommendations]
  );

  const matchScoreMap = useMemo(() => {
    const map = new Map();
    data.allScholarships.forEach((s) => {
      const rec = recommendationMap.get(s.id) || null;
      map.set(s.id, computeMatchBreakdown(data.profile, s, rec).score);
    });
    return map;
  }, [data.allScholarships, recommendationMap, data.profile]);

  const spotlightRecommendation = useMemo(() => {
    if (data.recommendations.length > 0) {
      return [...data.recommendations].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
    }
    if (data.allScholarships.length > 0) {
      const sorted = [...data.allScholarships].sort(
        (a, b) => (matchScoreMap.get(b.id) || 0) - (matchScoreMap.get(a.id) || 0)
      );
      const top = sorted[0];
      const b = computeMatchBreakdown(data.profile, top);
      return { scholarship: top, score: b.score, reasons: b.whyPills };
    }
    return null;
  }, [data.recommendations, data.allScholarships, data.profile, matchScoreMap]);

  const appliedScholarshipIds = useMemo(
    () =>
      new Set(
        data.applications
          .filter((a) => a.status !== "WITHDRAWN")
          .map((a) => a.scholarship?.id || a.scholarshipId)
          .filter(Boolean)
      ),
    [data.applications]
  );

  function isApplied(scholarshipId) {
    return appliedScholarshipIds.has(scholarshipId);
  }

  function isSaved(scholarshipId) {
    return data.saved.some((item) => item.scholarship?.id === scholarshipId);
  }

  /* ---------- Bookmark Actions ---------- */
  async function saveScholarship(scholarship) {
    if (busySaves.current.has(scholarship.id)) return;
    busySaves.current.add(scholarship.id);

    setData((current) => ({
      ...current,
      saved: [{ scholarship }, ...current.saved],
    }));

    if (data.demoFallback) {
      addToast(`Saved "${scholarship.title}" to Saved Vault.`, { type: "success" });
      busySaves.current.delete(scholarship.id);
      return;
    }

    try {
      await api.post("/saved-scholarships", { scholarshipId: scholarship.id });
      addToast(`Saved "${scholarship.title}" to Saved Vault!`, { type: "success" });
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

    if (data.demoFallback) {
      addToast(`Removed "${scholarship.title}" from Saved Vault.`);
      busySaves.current.delete(scholarship.id);
      return;
    }

    try {
      await api.delete(`/saved-scholarships/${scholarship.id}`);
      addToast(`Removed "${scholarship.title}" from Saved Vault.`);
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

  /* ---------- Application Actions ---------- */
  async function submitApplication(scholarship, coverLetter) {
    if (data.demoFallback) {
      const mockApp = {
        id: Date.now(),
        scholarshipId: scholarship.id,
        scholarship,
        status: "SUBMITTED",
        coverLetter: coverLetter || null,
        appliedAt: new Date().toISOString(),
      };
      setData((current) => ({
        ...current,
        applications: [mockApp, ...current.applications],
      }));
      addToast(`Application submitted for "${scholarship.title}"!`, { type: "success" });
      return true;
    }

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
      addToast(`Application submitted for "${scholarship.title}"!`, { type: "success" });
      return true;
    } catch (err) {
      if (err.response?.status === 409) {
        addToast("You have already applied for this scholarship.", { type: "error" });
        return true;
      }
      addToast(readError(err, "Could not submit your application."), { type: "error" });
      return false;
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
      addToast("Application has been withdrawn.", { type: "info" });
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
      addToast("Statement & cover letter updated!", { type: "success" });
      return true;
    } catch (err) {
      addToast(readError(err, "Could not update cover letter."), { type: "error" });
      return false;
    }
  }

  function handleProfileUpdated(newProfile) {
    setData((current) => ({ ...current, profile: newProfile }));
    handleRefresh();
  }

  function handleLogoutConfirm() {
    logout();
    navigate("/login", { replace: true });
  }

  const navCounts = useMemo(
    () => ({
      recommendations: data.recommendations.length || data.allScholarships.length,
      saved: data.saved.length,
      applications: data.applications.filter(
        (a) => a.status !== "WITHDRAWN" && a.status !== "REJECTED"
      ).length,
      notifications: data.saved.length > 0 ? 1 : 0,
    }),
    [data]
  );

  const isDiscoverSurface =
    activeTab === "overview" ||
    activeTab === "recommendations" ||
    activeTab === "find-scholarships";

  return (
    <div className="student-dashboard-shell min-h-screen bg-[#F4F9FD] pb-20 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Floating Glassmorphic Pill Navigation */}
      <FloatingTopNav
        user={user}
        profile={data.profile}
        activeTab={activeTab}
        searchValue={scholarshipSearch}
        onClearSearch={() => setScholarshipSearch("")}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onSelectTab={handleSelectTab}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        onLogoutClick={() => setLogoutModalOpen(true)}
        counts={navCounts}
      />

      {/* Main Content Container (Full-width Alabaster Canvas, no heavy sidebar) */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {isDiscoverSurface && (
              <div className="space-y-8 animate-fade-in">
                <BentoHeroSection
                  user={user}
                  profile={data.profile}
                  spotlightRecommendation={spotlightRecommendation}
                  isSaved={isSaved}
                  isApplied={isApplied}
                  onSaveToggle={toggleSaved}
                  onQuickApply={(s) => setDrawerScholarship(s)}
                  onInspectSpotlight={(s) => setDrawerScholarship(s)}
                  onOpenReadinessDrawer={(focus) =>
                    setReadinessDrawer({ open: true, focus })
                  }
                />

                <DiscoveryFeed
                  scholarships={data.allScholarships}
                  recommendations={data.recommendations}
                  profile={data.profile}
                  searchQuery={scholarshipSearch}
                  onClearSearch={() => setScholarshipSearch("")}
                  isSaved={isSaved}
                  isApplied={isApplied}
                  onSaveToggle={toggleSaved}
                  onOpenDrawer={(s) => setDrawerScholarship(s)}
                />
              </div>
            )}

            {activeTab === "saved" && (
              <SavedView
                saved={data.saved}
                applications={data.applications}
                onApplyClick={(s) => setDrawerScholarship(s)}
                onRemoveSaved={removeSaved}
                onNavigateTab={handleSelectTab}
              />
            )}

            {activeTab === "applications" && (
              <ApplicationsView
                applications={data.applications}
                onWithdrawApplication={withdrawApplication}
                onSaveCoverLetter={saveCoverLetter}
                onNavigateTab={handleSelectTab}
                addToast={addToast}
              />
            )}

            {activeTab === "profile" && (
              <ProfileView
                user={user}
                profile={data.profile}
                onProfileUpdated={handleProfileUpdated}
                addToast={addToast}
                onNavigateTab={handleSelectTab}
              />
            )}

            {(activeTab === "academic" || activeTab === "documents") && (
              <StudentProfileVerificationView
                profile={data.profile}
                onProfileUpdated={handleProfileUpdated}
                addToast={addToast}
              />
            )}

            {activeTab === "history" && (
              <HistoryView
                applications={data.applications}
                onNavigateTab={handleSelectTab}
              />
            )}

            {activeTab === "notifications" && (
              <NotificationsView
                applications={data.applications}
                saved={data.saved}
                recommendations={data.recommendations}
                onNavigateTab={handleSelectTab}
                addToast={addToast}
              />
            )}

            {activeTab === "settings" && (
              <SettingsView user={user} addToast={addToast} />
            )}
          </>
        )}
      </main>

      {/* Slide-Over Scholarship Detail & Instant Apply Drawer (UX Gold) */}
      <ScholarshipDrawer
        scholarship={drawerScholarship}
        recommendation={
          drawerScholarship ? recommendationMap.get(drawerScholarship.id) : null
        }
        profile={data.profile}
        documents={data.documents}
        saved={drawerScholarship ? isSaved(drawerScholarship.id) : false}
        applied={drawerScholarship ? isApplied(drawerScholarship.id) : false}
        onSaveToggle={toggleSaved}
        onSubmitApplication={submitApplication}
        onOpenReadiness={() => setReadinessDrawer({ open: true, focus: "overview" })}
        onClose={() => setDrawerScholarship(null)}
      />

      {/* Profile & Document Readiness Preview Drawer */}
      <ReadinessPreviewDrawer
        open={readinessDrawer.open}
        focusSection={readinessDrawer.focus}
        profile={data.profile}
        documents={data.documents}
        onClose={() => setReadinessDrawer((prev) => ({ ...prev, open: false }))}
        onManageDocs={() => handleSelectTab("documents")}
      />

      {/* Cmd+K Command Search Palette */}
      <CommandSearchModal
        open={commandOpen}
        scholarships={data.allScholarships}
        matchScoreMap={matchScoreMap}
        searchValue={scholarshipSearch}
        onSearchChange={(val) => {
          setScholarshipSearch(val);
          if (!isDiscoverSurface && val.trim()) {
            handleSelectTab("overview");
          }
        }}
        onSelectScholarship={(s) => setDrawerScholarship(s)}
        onClose={() => setCommandOpen(false)}
      />

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl animate-pop dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-extrabold text-[#1C1917]">
              Sign out of ScholarMatch?
            </h3>
            <p className="text-xs leading-relaxed text-[#57534E]">
              Your saved vault, verified credentials, and applications remain safely stored.
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="cursor-pointer rounded-2xl border border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2 text-xs font-bold text-[#57534E] transition hover:bg-white hover:text-[#1C1917]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogoutConfirm}
                className="cursor-pointer rounded-2xl bg-red-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification Stack */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
