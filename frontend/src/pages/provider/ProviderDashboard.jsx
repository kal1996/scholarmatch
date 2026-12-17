import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { LogOut } from "lucide-react";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";
import {
  PROVIDER_ROUTE_PATH_TO_TAB,
  PROVIDER_SIDEBAR_MENU,
  PROVIDER_TAB_ROUTES,
  readApiError,
} from "../../components/provider/providerConstants";

// Executive Next-Gen Provider Components
import ProviderNavRail from "../../components/provider/nextgen/ProviderNavRail";
import ProviderTopBar from "../../components/provider/nextgen/ProviderTopBar";
import ExecutiveOverviewView from "../../components/provider/nextgen/ExecutiveOverviewView";
import ScholarshipWizardDrawer from "../../components/provider/nextgen/ScholarshipWizardDrawer";
import SplitApplicantDesk from "../../components/provider/nextgen/SplitApplicantDesk";
import OrganizationTrustView from "../../components/provider/nextgen/OrganizationTrustView";
import {
  DEMO_PROVIDER_APPLICATIONS,
  DEMO_PROVIDER_PROFILE,
  DEMO_PROVIDER_SCHOLARSHIPS,
} from "../../components/provider/nextgen/mockProviderData";

// Secondary Views & Shared Overlays
import ProviderScholarshipsView from "../../components/provider/views/ProviderScholarshipsView";
import ProviderAnalyticsView from "../../components/provider/views/ProviderAnalyticsView";
import ProviderSettingsView from "../../components/provider/views/ProviderSettingsView";
import ConfirmDeleteModal from "../../components/provider/ConfirmDeleteModal";
import ToastStack from "../../components/student/dashboard/ToastStack";

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading admissions portal">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-3xl bg-slate-200/70 dark:bg-slate-800" />
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 rounded-3xl bg-slate-200/55 dark:bg-slate-800" />
        ))}
      </div>
    </div>
  );
}

export default function ProviderDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const activeTab = useMemo(() => {
    const cleanPath = location.pathname.replace(/\/+$/, "");
    if (PROVIDER_ROUTE_PATH_TO_TAB[cleanPath]) {
      return PROVIDER_ROUTE_PATH_TO_TAB[cleanPath];
    }
    const tabParam = searchParams.get("tab");
    if (tabParam && PROVIDER_SIDEBAR_MENU.some((m) => m.id === tabParam)) {
      return tabParam;
    }
    return "overview";
  }, [location.pathname, searchParams]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  function handleSelectTab(tabId) {
    const targetRoute = PROVIDER_TAB_ROUTES[tabId] || "/provider/dashboard";
    setMobileMenuOpen(false);
    navigate(targetRoute);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Provider Data State
  const [profile, setProfile] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [statsData, setStatsData] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  // Interactive "Simulate Verification State" dev toggle (null = follow live profile state)
  const [simulatedVerifiedOverride, setSimulatedVerifiedOverride] = useState(null);

  const liveVerified =
    profile?.isVerified === true || profile?.verificationStatus === "VERIFIED";
  const isProviderVerified =
    simulatedVerifiedOverride !== null ? simulatedVerifiedOverride : liveVerified;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Wizard & Modal State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingScholarship, setEditingScholarship] = useState(null);
  const [deletingScholarship, setDeletingScholarship] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [filterScholarshipIdForApps, setFilterScholarshipIdForApps] = useState("ALL");

  // Toast Stack
  const [toasts, setToasts] = useState([]);
  const toastCounter = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "success") => {
      toastCounter.current += 1;
      const id = toastCounter.current;
      const normalizedType = type === "error" ? "error" : type === "info" ? "info" : "success";
      setToasts((prev) => [...prev.slice(-2), { id, message, type: normalizedType }]);
      setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast]
  );

  // Fetch Provider Data from Express + Prisma API (with offline demo fallback)
  useEffect(() => {
    let cancelled = false;

    async function loadProviderData() {
      try {
        const [profRes, scholRes, appRes, statsRes] = await Promise.allSettled([
          api.get("/organizer/profile"),
          api.get("/organizer/scholarships"),
          api.get("/organizer/applications"),
          api.get("/organizer/stats"),
        ]);

        if (cancelled) return;

        const apiFailed = profRes.status === "rejected" && scholRes.status === "rejected";

        if (apiFailed) {
          setProfile(DEMO_PROVIDER_PROFILE);
          setScholarships(DEMO_PROVIDER_SCHOLARSHIPS);
          setApplications(DEMO_PROVIDER_APPLICATIONS);
          setStatsData(null);
          setDemoMode(true);
        } else {
          setProfile(
            profRes.status === "fulfilled" ? profRes.value.data.profile : null
          );
          setScholarships(
            scholRes.status === "fulfilled" ? scholRes.value.data.scholarships || [] : []
          );
          setApplications(
            appRes.status === "fulfilled" ? appRes.value.data.applications || [] : []
          );
          setStatsData(
            statsRes.status === "fulfilled" ? statsRes.value.data.stats || null : null
          );
          setDemoMode(false);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadProviderData();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRefresh() {
    setRefreshing(true);
    setReloadKey((k) => k + 1);
  }

  function handleToggleSimulateVerified() {
    const next = !isProviderVerified;
    setSimulatedVerifiedOverride(next);
    addToast(
      next
        ? "Simulated State: Verified Institution (publishing unlocked)."
        : "Simulated State: Unverified Institution (publishing locked).",
      next ? "success" : "info"
    );
  }

  // Computed Stats for Sidebar, Analytics & Overview
  const computedStats = useMemo(() => {
    const totalScholarships = scholarships.length;
    const activeScholarships = scholarships.filter((s) => s.isActive).length;
    const totalApplications = applications.length;
    const pendingReviews = applications.filter((a) =>
      ["PENDING", "SUBMITTED", "UNDER_REVIEW"].includes(a.status)
    ).length;
    const underReview = applications.filter((a) => a.status === "UNDER_REVIEW").length;
    const acceptedCount = applications.filter((a) =>
      ["ACCEPTED", "APPROVED"].includes(a.status)
    ).length;
    const shortlistedCount = applications.filter((a) => a.status === "SHORTLISTED").length;
    const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;
    const totalFunding = scholarships.reduce(
      (sum, s) => sum + (s.fundingAmount ? Number(s.fundingAmount) : 0),
      0
    );

    const gpas = applications
      .map((a) => a.user?.profile?.gpa)
      .filter((g) => g !== null && g !== undefined && !Number.isNaN(Number(g)))
      .map((g) => Number(g));

    const averageGPA =
      gpas.length > 0
        ? Number((gpas.reduce((a, b) => a + b, 0) / gpas.length).toFixed(2))
        : statsData?.averageGPA || 0;

    return {
      totalScholarships,
      activeScholarships,
      totalApplications,
      pendingReviews,
      underReview,
      acceptedCount,
      shortlistedCount,
      rejectedCount,
      totalFunding,
      averageGPA,
    };
  }, [scholarships, applications, statsData]);

  /* ---------- Handlers ---------- */
  function handleOpenCreateScholarship() {
    if (!isProviderVerified) {
      addToast(
        "Institution verification required. Complete your Organization Profile while Admin reviews your license.",
        "error"
      );
      return;
    }
    setEditingScholarship(null);
    setWizardOpen(true);
  }

  function handleOpenEditScholarship(scholarship) {
    setEditingScholarship(scholarship);
    setWizardOpen(true);
  }

  function handleScholarshipSaved(saved) {
    if (editingScholarship) {
      setScholarships((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      addToast(`Updated "${saved.title}".`);
    } else {
      setScholarships((prev) => [saved, ...prev]);
      addToast(`Published "${saved.title}"!`);
    }
  }

  async function handleToggleScholarshipStatus(scholarship) {
    const nextActive = !scholarship.isActive;
    if (demoMode) {
      setScholarships((prev) =>
        prev.map((s) => (s.id === scholarship.id ? { ...s, isActive: nextActive } : s))
      );
      addToast(
        `"${scholarship.title}" is now ${nextActive ? "Active" : "Paused"}.`,
        nextActive ? "success" : "info"
      );
      return;
    }

    try {
      const res = await api.put(`/organizer/scholarships/${scholarship.id}`, {
        isActive: nextActive,
      });
      const updated = res.data?.scholarship || { ...scholarship, isActive: nextActive };
      setScholarships((prev) => prev.map((s) => (s.id === scholarship.id ? updated : s)));
      addToast(
        `"${scholarship.title}" is now ${nextActive ? "Active" : "Paused"}.`,
        nextActive ? "success" : "info"
      );
    } catch (err) {
      addToast(readApiError(err, "Failed to update scholarship status."), "error");
    }
  }

  async function handleDuplicateScholarship(scholarship) {
    if (demoMode) {
      const copy = {
        ...scholarship,
        id: Date.now(),
        title: `${scholarship.title} (Copy)`,
        isActive: false,
      };
      setScholarships((prev) => [copy, ...prev]);
      addToast(`Duplicated "${scholarship.title}".`);
      return;
    }

    try {
      const res = await api.post(`/organizer/scholarships/${scholarship.id}/duplicate`);
      const copy = res.data?.scholarship;
      if (copy) {
        setScholarships((prev) => [copy, ...prev]);
        addToast(`Duplicated "${scholarship.title}" as draft.`);
      }
    } catch (err) {
      addToast(readApiError(err, "Failed to duplicate scholarship."), "error");
    }
  }

  async function handleConfirmDeleteScholarship(scholarship) {
    setDeleteLoading(true);
    if (demoMode) {
      setScholarships((prev) => prev.filter((s) => s.id !== scholarship.id));
      addToast(`Deleted "${scholarship.title}".`);
      setDeletingScholarship(null);
      setDeleteLoading(false);
      return;
    }

    try {
      const res = await api.delete(`/organizer/scholarships/${scholarship.id}?permanent=true`);
      if (res.data?.deactivated) {
        setScholarships((prev) =>
          prev.map((s) => (s.id === scholarship.id ? { ...s, isActive: false } : s))
        );
        addToast("Listing has existing applications and was paused instead of deleted.", "info");
      } else {
        setScholarships((prev) => prev.filter((s) => s.id !== scholarship.id));
        addToast(`Deleted "${scholarship.title}".`);
      }
      setDeletingScholarship(null);
    } catch (err) {
      addToast(readApiError(err, "Failed to delete scholarship."), "error");
    } finally {
      setDeleteLoading(false);
    }
  }

  function handleApplicationStatusUpdated(updatedApp) {
    setApplications((prev) =>
      prev.map((a) => (a.id === updatedApp.id ? updatedApp : a))
    );
    const labelMap = {
      SHORTLISTED: "Shortlisted",
      ACCEPTED: "Accepted",
      REJECTED: "Rejected",
    };
    addToast(
      `${updatedApp.user?.name || "Candidate"} marked as ${labelMap[updatedApp.status] || updatedApp.status}.`,
      updatedApp.status === "REJECTED" ? "info" : "success"
    );
  }

  function handleProfileSaved(saved) {
    setProfile(saved);
    addToast("Organization profile & trust settings saved.");
  }

  function handleFilterAppsByScholarship(id) {
    setFilterScholarshipIdForApps(String(id));
    handleSelectTab("applications");
  }

  return (
    <div className="provider-dashboard-shell flex min-h-screen bg-[#F4F9FD] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Deep Obsidian Slate Navigation Rail */}
      <ProviderNavRail
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        profile={profile}
        user={user}
        isProviderVerified={isProviderVerified}
        onOpenCreateScholarship={handleOpenCreateScholarship}
        counts={{
          scholarships: computedStats.totalScholarships,
          pendingReviews: computedStats.pendingReviews,
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      {/* Right Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <ProviderTopBar
          activeTab={activeTab}
          profile={profile}
          isProviderVerified={isProviderVerified}
          simulatedVerified={isProviderVerified}
          onToggleSimulateVerified={handleToggleSimulateVerified}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCreateScholarship={handleOpenCreateScholarship}
          onCompleteOrgProfile={() => handleSelectTab("profile")}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <>
              {activeTab === "overview" && (
                <ExecutiveOverviewView
                  scholarships={scholarships}
                  applications={applications}
                  isProviderVerified={isProviderVerified}
                  onToggleStatus={handleToggleScholarshipStatus}
                  onOpenWizard={handleOpenCreateScholarship}
                  onEditScholarship={handleOpenEditScholarship}
                  onReviewScholarshipApps={handleFilterAppsByScholarship}
                />
              )}

              {activeTab === "applications" && (
                <SplitApplicantDesk
                  applications={applications}
                  scholarships={scholarships}
                  initialScholarshipFilter={filterScholarshipIdForApps}
                  demoMode={demoMode}
                  onStatusUpdated={handleApplicationStatusUpdated}
                  addToast={addToast}
                />
              )}

              {activeTab === "scholarships" && (
                <ProviderScholarshipsView
                  scholarships={scholarships}
                  applications={applications}
                  isProviderVerified={isProviderVerified}
                  onOpenCreateScholarship={handleOpenCreateScholarship}
                  onOpenEditScholarship={handleOpenEditScholarship}
                  onDuplicateScholarship={handleDuplicateScholarship}
                  onToggleStatus={handleToggleScholarshipStatus}
                  onOpenDeleteModal={(s) => setDeletingScholarship(s)}
                  onFilterApplicationsByScholarship={handleFilterAppsByScholarship}
                />
              )}

              {activeTab === "profile" && (
                <OrganizationTrustView
                  profile={profile}
                  isProviderVerified={isProviderVerified}
                  demoMode={demoMode}
                  onProfileSaved={handleProfileSaved}
                  addToast={addToast}
                />
              )}

              {activeTab === "analytics" && (
                <ProviderAnalyticsView
                  scholarships={scholarships}
                  applications={applications}
                  stats={computedStats}
                />
              )}

              {activeTab === "settings" && (
                <ProviderSettingsView
                  user={user}
                  profile={profile}
                  addToast={addToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* 2-Step "Post New Scholarship" Wizard Drawer */}
      <ScholarshipWizardDrawer
        key={editingScholarship?.id || (wizardOpen ? "create-new" : "closed")}
        isOpen={wizardOpen}
        scholarship={editingScholarship}
        profile={profile}
        demoMode={demoMode}
        onClose={() => setWizardOpen(false)}
        onSuccess={handleScholarshipSaved}
      />

      {/* Delete Scholarship Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingScholarship)}
        onClose={() => setDeletingScholarship(null)}
        scholarship={deletingScholarship}
        onConfirm={handleConfirmDeleteScholarship}
        loading={deleteLoading}
      />

      {/* Sign Out Confirmation */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl animate-pop dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-50">
              Sign out of Admissions Console?
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Active scholarship listings and applicant evaluations remain safely saved.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-white hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login", { replace: true });
                }}
                className="cursor-pointer rounded-2xl bg-[#BE123C] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#9F1239]"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
