import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";
import { AdminIcon, getErrorMessage } from "../../components/admin/adminConstants";
import {
  AdminDashboardSkeleton,
  KpiSkeletonRow,
  TableSkeleton,
} from "../../components/admin/AdminSkeletons";
import AdminToastStack from "../../components/admin/AdminToastStack";
import ScholarshipManagementTable from "../../components/admin/ScholarshipManagementTable";
import ScholarshipFormDrawer from "../../components/admin/ScholarshipFormDrawer";
import ScholarshipViewModal from "../../components/admin/ScholarshipViewModal";
import ConfirmDeleteScholarshipModal from "../../components/admin/ConfirmDeleteScholarshipModal";
import AdminUsersView from "../../components/admin/AdminUsersView";
import {
  ActivityView,
  AdminSettingsView,
  ApplicationsView,
  CategoriesSystemView,
  ComplaintsView,
  PublicationRequestsView,
  RecommendationsView,
  ReportsView,
} from "../../components/admin/AdminSecondaryViews";

const PRIMARY_NAV = [
  { id: "overview", label: "Dashboard", path: "/admin/dashboard", icon: "grid" },
  { id: "scholarships", label: "Manage Scholarships", path: "/admin/scholarships", icon: "cap" },
  {
    id: "users",
    label: "Users",
    path: "/admin/students",
    matchTabs: ["students", "providers"],
    icon: "users",
  },
  { id: "settings", label: "Settings", path: "/admin/settings", icon: "settings" },
];

const OPERATIONS_NAV = [
  { id: "applications", label: "Applications", path: "/admin/applications", icon: "file" },
  {
    id: "publication-requests",
    label: "Approvals",
    path: "/admin/publication-requests",
    icon: "checkCircle",
  },
  { id: "categories", label: "Categories", path: "/admin/categories", icon: "spark" },
  { id: "complaints", label: "Complaints", path: "/admin/complaints", icon: "bell" },
  { id: "activity", label: "Activity Log", path: "/admin/activity", icon: "chart" },
  { id: "reports", label: "Reports", path: "/admin/reports", icon: "chart" },
];

const TITLES = {
  overview: ["Dashboard", "Monitor scholarships, student growth, and platform operations."],
  scholarships: ["Manage Scholarships", "Create, edit, filter, and publish scholarship opportunities."],
  students: ["Users", "Manage registered students and providers."],
  providers: ["Users · Providers", "Verify scholarship provider organizations and credentials."],
  "publication-requests": ["Publication Approvals", "Review provider-submitted scholarships before publishing."],
  recommendations: ["Recommendations", "Overview of personalized student scholarship matching."],
  applications: ["Applications", "Review student submissions and update application decisions."],
  categories: ["Categories & System", "Configure scholarship categories and platform defaults."],
  complaints: ["Reports & Complaints", "Review and resolve submitted user concerns."],
  activity: ["Activity Log", "Audit trail of recent administrator actions."],
  reports: ["Platform Reports", "Export operational summaries and application records."],
  settings: ["Settings", "Manage your administrator profile and security credentials."],
};

function KpiCard({ title, value, note, icon, accent = "blue", badgeText }) {
  const accents = {
    blue: "bg-blue-50 text-[#2563EB]",
    academic: "bg-blue-50 text-[#1E3A8A]",
    emerald: "bg-emerald-50 text-[#10B981]",
    indigo: "bg-indigo-50 text-[#1E3A8A]",
  };

  return (
    <article className="group rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs sm:text-sm font-semibold text-[#64748B]">{title}</p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${
            accents[accent] || accents.blue
          }`}
        >
          <AdminIcon name={icon} className="h-5 w-5" />
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2.5">
        <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          {Number(value || 0).toLocaleString()}
        </p>
        {badgeText && (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#10B981]">
            {badgeText}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs text-[#64748B]">{note}</p>
    </article>
  );
}

function DashboardOverview({
  stats,
  scholarships,
  search,
  onView,
  onEdit,
  onDelete,
  onToggle,
  onCreate,
  onNavigate,
}) {
  const maxActivity = Math.max(1, ...(stats.applicationActivity || []).map((item) => item.count));
  const attention = [
    {
      count: stats.pendingApplications,
      label: "Applications to review",
      detail: "New student submissions awaiting decision.",
      path: "/admin/applications",
      tone: "blue",
    },
    {
      count: stats.publicationRequests,
      label: "Publication approvals",
      detail: "Provider listings waiting to go live.",
      path: "/admin/publication-requests",
      tone: "blue",
    },
    {
      count: stats.pendingProviders,
      label: "Providers to verify",
      detail: "Organizations awaiting verification.",
      path: "/admin/providers",
      tone: "emerald",
    },
    {
      count: stats.expiringScholarships,
      label: "Deadlines within 7 days",
      detail: "Active scholarships closing soon.",
      path: "/admin/scholarships",
      tone: "red",
    },
    {
      count: stats.openComplaints,
      label: "Open complaints",
      detail: "User reports needing follow-up.",
      path: "/admin/complaints",
      tone: "red",
    },
  ];
  const activeAttention = attention.filter((item) => item.count > 0);
  const totalScholarshipsCount = stats.totalScholarships ?? scholarships.length;
  const activeRatio = totalScholarshipsCount
    ? Math.round(((stats.activeScholarships || 0) / totalScholarshipsCount) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Scholarships"
          value={totalScholarshipsCount}
          note={`${stats.draftScholarships || 0} drafts · ${stats.expiredScholarships || 0} expired`}
          icon="cap"
          accent="academic"
        />
        <KpiCard
          title="Active Scholarships"
          value={stats.activeScholarships}
          badgeText={`${activeRatio}% live`}
          note="Currently open for applications"
          icon="checkCircle"
          accent="emerald"
        />
        <KpiCard
          title="Total Registered Students"
          value={stats.registeredStudents}
          note={`${stats.organizers || 0} registered providers`}
          icon="users"
          accent="blue"
        />
        <KpiCard
          title="Total Applications"
          value={stats.applicationsReceived}
          note={`${stats.pendingApplications || 0} pending review`}
          icon="file"
          accent="indigo"
        />
      </div>

      {/* Analytics + Action Center */}
      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                Application Activity
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#64748B]">
                Submissions received across the last 6 months.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1E3A8A]">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              Applications
            </span>
          </div>

          <div className="mt-6 grid h-48 grid-cols-6 items-end gap-2 border-b border-[#E2E8F0] px-1 sm:gap-5 sm:px-3">
            {(stats.applicationActivity || []).map((item) => (
              <div key={item.label} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-[11px] font-semibold text-[#64748B]">
                  {item.count || ""}
                </span>
                <div
                  className={`w-full max-w-11 rounded-t-lg transition-all ${
                    item.count
                      ? "bg-[#2563EB] hover:bg-[#1E3A8A]"
                      : "bg-slate-100"
                  }`}
                  style={{ height: `${Math.max(8, (item.count / maxActivity) * 124)}px` }}
                  title={`${item.label}: ${item.count} applications`}
                />
                <span className="pb-2 text-[11px] sm:text-xs font-medium text-[#64748B]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <span className="text-[#64748B]">
              <strong className="font-semibold text-[#0F172A]">
                {Number(stats.applicationsReceived || 0).toLocaleString()}
              </strong>{" "}
              total applications processed
            </span>
            <button
              type="button"
              onClick={() => onNavigate("/admin/applications")}
              className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:text-[#1E3A8A] transition cursor-pointer"
            >
              Review applications
              <AdminIcon name="arrow" className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Action Queue</h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#64748B]">
                Items awaiting administrator attention.
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1E3A8A]">
              {attention.reduce((sum, item) => sum + item.count, 0)}
            </span>
          </div>

          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {activeAttention.map((item) => {
              const badgeTone =
                item.tone === "emerald"
                  ? "bg-emerald-50 text-[#10B981]"
                  : item.tone === "red"
                  ? "bg-red-50 text-[#EF4444]"
                  : "bg-blue-50 text-[#2563EB]";
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className="flex w-full items-center gap-3.5 rounded-xl px-2 py-3 text-left hover:bg-[#F8FAFC] transition cursor-pointer"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${badgeTone}`}
                  >
                    {item.count}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#0F172A]">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#64748B]">{item.detail}</span>
                  </span>
                  <AdminIcon name="chevronRight" className="h-4 w-4 shrink-0 text-[#64748B]" />
                </button>
              );
            })}
            {!activeAttention.length && (
              <div className="py-10 text-center">
                <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-[#10B981]">
                  <AdminIcon name="check" className="h-5 w-5" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-[#0F172A]">All caught up</p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  No pending approvals or open alerts.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Interactive Scholarship Management Table */}
      <ScholarshipManagementTable
        scholarships={scholarships}
        globalSearch={search}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
        onToggle={onToggle}
        onCreate={onCreate}
        compact
      />
    </div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.pathname.split("/")[2] || "dashboard";
  const currentTab = activeTab === "dashboard" ? "overview" : activeTab;

  const [stats, setStats] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [students, setStudents] = useState([]);
  const [providers, setProviders] = useState([]);
  const [publicationRequests, setPublicationRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activities, setActivities] = useState([]);
  const [systemSettings, setSystemSettings] = useState({});
  const [applications, setApplications] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Modals & Drawers state
  const [editingScholarship, setEditingScholarship] = useState(undefined);
  const [viewingScholarship, setViewingScholarship] = useState(null);
  const [deletingScholarship, setDeletingScholarship] = useState(null);
  const [deletingInProgress, setDeletingInProgress] = useState(false);
  const [savingApplication, setSavingApplication] = useState(null);

  // Toast notifications state
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef(new Map());
  const toastRemainingRef = useRef(new Map());

  // Mobile navigation drawer refs
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);

  const [title, subtitle] = TITLES[currentTab] || TITLES.overview;
  const anyModalOpen =
    editingScholarship !== undefined ||
    Boolean(viewingScholarship) ||
    Boolean(deletingScholarship) ||
    drawerOpen;

  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    toastRemainingRef.current.delete(id);
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const scheduleToastRemoval = useCallback(
    (id, duration = 4500) => {
      const existing = toastTimersRef.current.get(id);
      if (existing) clearTimeout(existing);
      toastRemainingRef.current.set(id, { startedAt: Date.now(), duration });
      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const pauseToastTimer = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    const meta = toastRemainingRef.current.get(id);
    if (timer && meta) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
      const elapsed = Date.now() - meta.startedAt;
      toastRemainingRef.current.set(id, {
        startedAt: Date.now(),
        duration: Math.max(1200, meta.duration - elapsed),
      });
    }
  }, []);

  const resumeToastTimer = useCallback(
    (id) => {
      const meta = toastRemainingRef.current.get(id);
      if (meta && !toastTimersRef.current.has(id)) {
        scheduleToastRemoval(id, meta.duration);
      }
    },
    [scheduleToastRemoval]
  );

  const notify = useCallback(
    (message, type = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((current) => [...current.slice(-3), { id, message, type }]);
      scheduleToastRemoval(id, type === "error" ? 6000 : 4500);
    },
    [scheduleToastRemoval]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  // Mobile navigation drawer handlers
  const openDrawer = useCallback(async () => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || drawer.open) return;

    drawer.showModal();

    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );
    }

    scroller.scrollTo({ left: 0, behavior: "auto" });
  }, []);

  const closeDrawer = useCallback(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !drawer.open) return;
    if (!scroller || scroller.offsetWidth === 0) {
      drawer.close();
      setDrawerOpen(false);
      return;
    }
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }, []);

  const hasStats = Boolean(stats);
  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!hasStats || !drawer || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(1, window.innerWidth);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold) {
          if (drawer.open) drawer.close();
          setDrawerOpen(false);
        } else if (entry.intersectionRatio === 1) {
          setDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    const supportsScrollTimeline = CSS.supports("animation-timeline: scroll()");
    function handleScroll() {
      const width = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      drawer.style.setProperty("--drawer-backdrop", String(ratio));
    }
    if (!supportsScrollTimeline) {
      scroller.addEventListener("scroll", handleScroll, { passive: true });
    }

    function handleCancel(event) {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    }
    drawer.addEventListener("cancel", handleCancel);

    return () => {
      observer.disconnect();
      if (!supportsScrollTimeline) {
        scroller.removeEventListener("scroll", handleScroll);
      }
      drawer.removeEventListener("cancel", handleCancel);
    };
  }, [hasStats, closeDrawer]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [
        dashboardResponse,
        scholarshipResponse,
        studentsResponse,
        providerResponse,
        requestResponse,
        categoryResponse,
        complaintResponse,
        activityResponse,
        settingsResponse,
        applicationResponse,
      ] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/scholarships"),
        api.get("/admin/accounts?role=STUDENT"),
        api.get("/admin/providers"),
        api.get("/admin/publication-requests"),
        api.get("/admin/categories"),
        api.get("/admin/complaints"),
        api.get("/admin/activities"),
        api.get("/admin/settings"),
        api.get("/applications/admin/all"),
      ]);
      setStats(dashboardResponse.data.stats);
      setScholarships(scholarshipResponse.data.scholarships || []);
      setStudents(studentsResponse.data.accounts || []);
      setProviders(providerResponse.data.providers || []);
      setPublicationRequests(requestResponse.data.requests || []);
      setCategories(categoryResponse.data.categories || []);
      setComplaints(complaintResponse.data.complaints || []);
      setActivities(activityResponse.data.activities || []);
      setSystemSettings(settingsResponse.data.settings || {});
      setApplications(applicationResponse.data.applications || []);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [
          dashboardResponse,
          scholarshipResponse,
          studentsResponse,
          providerResponse,
          requestResponse,
          categoryResponse,
          complaintResponse,
          activityResponse,
          settingsResponse,
          applicationResponse,
        ] = await Promise.all([
          api.get("/admin/dashboard"),
          api.get("/admin/scholarships"),
          api.get("/admin/accounts?role=STUDENT"),
          api.get("/admin/providers"),
          api.get("/admin/publication-requests"),
          api.get("/admin/categories"),
          api.get("/admin/complaints"),
          api.get("/admin/activities"),
          api.get("/admin/settings"),
          api.get("/applications/admin/all"),
        ]);
        if (!active) return;
        setStats(dashboardResponse.data.stats);
        setScholarships(scholarshipResponse.data.scholarships || []);
        setStudents(studentsResponse.data.accounts || []);
        setProviders(providerResponse.data.providers || []);
        setPublicationRequests(requestResponse.data.requests || []);
        setCategories(categoryResponse.data.categories || []);
        setComplaints(complaintResponse.data.complaints || []);
        setActivities(activityResponse.data.activities || []);
        setSystemSettings(settingsResponse.data.settings || {});
        setApplications(applicationResponse.data.applications || []);
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function toggleScholarship(scholarship) {
    try {
      const nextActive = !scholarship.isActive;
      const response = await api.put(`/scholarships/${scholarship.id}`, {
        isActive: nextActive,
        publicationStatus: nextActive ? "APPROVED" : scholarship.publicationStatus,
      });
      setScholarships((current) =>
        current.map((item) =>
          item.id === scholarship.id ? { ...item, ...response.data.scholarship } : item
        )
      );
      const dashboardResponse = await api.get("/admin/dashboard");
      setStats(dashboardResponse.data.stats);
      notify(
        nextActive
          ? `"${scholarship.title}" is now Active.`
          : `"${scholarship.title}" has been deactivated.`,
        "success"
      );
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not update scholarship status."), "error");
    }
  }

  async function confirmDeleteScholarship(scholarship) {
    setDeletingInProgress(true);
    try {
      const response = await api.delete(`/scholarships/${scholarship.id}?permanent=true`);
      setDeletingScholarship(null);
      await loadData();
      notify(
        response.data?.message || `"${scholarship.title}" removed successfully.`,
        "success"
      );
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not delete scholarship."), "error");
    } finally {
      setDeletingInProgress(false);
    }
  }

  async function updateApplicationStatus(application, status) {
    setSavingApplication(application.id);
    try {
      const response = await api.put(`/applications/admin/${application.id}/status`, { status });
      setApplications((current) =>
        current.map((item) => (item.id === application.id ? response.data.application : item))
      );
      const dashboardResponse = await api.get("/admin/dashboard");
      setStats(dashboardResponse.data.stats);
      notify(`Application status updated to ${status.replace("_", " ")}.`, "success");
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not update application status."), "error");
    } finally {
      setSavingApplication(null);
    }
  }

  async function toggleAccountStatus(account) {
    try {
      const response = await api.put(`/admin/accounts/${account.id}/status`, {
        isActive: !account.isActive,
      });
      setStudents((current) =>
        current.map((item) => (item.id === account.id ? response.data.account : item))
      );
      notify(
        `${account.name} has been ${!account.isActive ? "activated" : "deactivated"}.`,
        "success"
      );
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not update account status."), "error");
    }
  }

  async function verifyProvider(provider, status) {
    try {
      const response = await api.patch(`/admin/verify-provider/${provider.id}`, { status });
      setProviders((current) =>
        current.map((item) => (item.id === provider.id ? response.data.provider : item))
      );
      const dashboardResponse = await api.get("/admin/dashboard");
      setStats(dashboardResponse.data.stats);
      notify(`${provider.organizationName} marked as ${status.toLowerCase()}.`, "success");
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not update provider verification."), "error");
    }
  }

  async function reviewPublication(request, status) {
    try {
      await api.put(`/admin/publication-requests/${request.id}`, { status });
      await loadData();
      notify(
        `"${request.title}" ${status === "APPROVED" ? "approved and published" : "rejected"}.`,
        "success"
      );
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not review publication request."), "error");
    }
  }

  async function createCategory(form) {
    const response = await api.post("/admin/categories", form);
    setCategories((current) =>
      [...current, response.data.category].sort((a, b) => a.name.localeCompare(b.name))
    );
    const dashboardResponse = await api.get("/admin/dashboard");
    setStats(dashboardResponse.data.stats);
  }

  async function toggleCategory(category) {
    try {
      const response = await api.put(`/admin/categories/${category.id}`, {
        isActive: !category.isActive,
      });
      setCategories((current) =>
        current.map((item) => (item.id === category.id ? response.data.category : item))
      );
      notify(
        `Category "${category.name}" ${!category.isActive ? "enabled" : "disabled"}.`,
        "success"
      );
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not update category."), "error");
    }
  }

  async function deleteCategory(category) {
    try {
      await api.delete(`/admin/categories/${category.id}`);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      setScholarships((current) =>
        current.map((item) =>
          item.categoryId === category.id ? { ...item, categoryId: null, category: null } : item
        )
      );
      notify(`Category "${category.name}" deleted.`, "success");
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not delete category."), "error");
    }
  }

  async function updateComplaint(complaint, status) {
    try {
      const response = await api.put(`/admin/complaints/${complaint.id}`, { status });
      setComplaints((current) =>
        current.map((item) =>
          item.id === complaint.id ? { ...item, ...response.data.complaint } : item
        )
      );
      const dashboardResponse = await api.get("/admin/dashboard");
      setStats(dashboardResponse.data.stats);
      notify(`Complaint marked as ${status.replace("_", " ").toLowerCase()}.`, "success");
    } catch (requestError) {
      notify(getErrorMessage(requestError, "Could not update complaint."), "error");
    }
  }

  async function saveSystemSettings(settings) {
    const response = await api.put("/admin/settings", settings);
    setSystemSettings(response.data.settings);
  }

  function handleLogout() {
    if (drawerRef.current?.open) {
      drawerRef.current.close();
    }
    logout();
    navigate("/");
  }

  function getBadgeCount(itemId) {
    if (itemId === "users") return stats?.pendingProviders || 0;
    if (itemId === "applications") return stats?.pendingApplications || 0;
    if (itemId === "publication-requests") return stats?.publicationRequests || 0;
    if (itemId === "complaints") return stats?.openComplaints || 0;
    return 0;
  }

  function renderNavItem(item, collapsed, isDrawer) {
    const selected =
      currentTab === item.id ||
      (item.matchTabs && item.matchTabs.includes(currentTab));
    const badge = getBadgeCount(item.id);

    return (
      <button
        key={item.id}
        type="button"
        title={collapsed ? item.label : undefined}
        onClick={() => {
          navigate(item.path);
          if (isDrawer) closeDrawer();
        }}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition cursor-pointer ${
          collapsed ? "justify-center px-2" : ""
        } ${
          selected
            ? "bg-blue-50 text-[#1E3A8A] font-semibold shadow-2xs ring-1 ring-blue-100"
            : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
        }`}
      >
        <AdminIcon
          name={item.icon}
          className={`h-4.5 w-4.5 shrink-0 ${
            selected ? "text-[#2563EB]" : "text-[#64748B] group-hover:text-[#0F172A]"
          }`}
        />
        {!collapsed && (
          <>
            <span className="flex-1 truncate">{item.label}</span>
            {badge > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  selected
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#F8FAFC] text-[#1E3A8A] border border-[#E2E8F0]"
                }`}
              >
                {badge}
              </span>
            )}
          </>
        )}
      </button>
    );
  }

  function renderSidebarContent(isDrawer = false) {
    const collapsed = !isDrawer && sidebarCollapsed;

    return (
      <>
        <div
          className={`flex h-[72px] shrink-0 items-center border-b border-[#E2E8F0] ${
            collapsed ? "justify-center px-3" : "justify-between px-5"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A] text-white shadow-xs">
              <AdminIcon name="cap" className="h-5 w-5" />
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <span className="block truncate text-base font-bold tracking-tight text-[#0F172A]">
                  ScholarMatch
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                  Admin Console
                </span>
              </div>
            )}
          </div>
          {isDrawer && (
            <button
              type="button"
              onClick={closeDrawer}
              autoFocus
              aria-label="Close navigation menu"
              className="rounded-xl p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
            >
              <AdminIcon name="close" className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin workspace">
          <div className="space-y-1">
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Core
              </p>
            )}
            {PRIMARY_NAV.map((item) => renderNavItem(item, collapsed, isDrawer))}
          </div>

          <div className="border-t border-[#E2E8F0] pt-4 space-y-1">
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Operations
              </p>
            )}
            {OPERATIONS_NAV.map((item) => renderNavItem(item, collapsed, isDrawer))}
          </div>
        </nav>

        <div className="mt-auto shrink-0 border-t border-[#E2E8F0] p-3 space-y-2">
          {!collapsed && (
            <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-[#0F172A]">
                  {user?.name || "Admin"}
                </span>
                <span className="block truncate text-[11px] text-[#64748B]">
                  Administrator
                </span>
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? "Log out" : undefined}
            className={`flex w-full items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-[#64748B] transition hover:border-red-200 hover:bg-red-50 hover:text-[#EF4444] cursor-pointer ${
              collapsed ? "justify-center px-2" : "justify-center"
            }`}
          >
            <AdminIcon name="logout" className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </>
    );
  }

  if (loading && !stats) {
    return <AdminDashboardSkeleton />;
  }

  if (error && !stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-5">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#EF4444]">
            <AdminIcon name="alert" className="h-6 w-6" />
          </div>
          <p className="mt-4 text-base font-bold text-[#0F172A]">
            Unable to load admin dashboard
          </p>
          <p className="mt-1.5 text-sm text-[#64748B]">{error}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadData}
              className="rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E3A8A] transition cursor-pointer"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Mobile swipeable navigation drawer */}
      <dialog
        ref={drawerRef}
        id="admin-nav-drawer"
        className="admin-drawer lg:hidden"
        aria-label="Admin navigation"
        onClick={(event) => {
          if (sheetRef.current && !sheetRef.current.contains(event.target)) {
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="admin-drawer-scroller">
          <div
            ref={sheetRef}
            className="admin-drawer-sheet border-r border-[#E2E8F0] bg-white text-[#0F172A] shadow-2xl"
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      </dialog>

      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200 lg:flex ${
          sidebarCollapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      <div className={`transition-all duration-200 ${sidebarCollapsed ? "lg:pl-[76px]" : "lg:pl-64"}`}>
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
          <div className="flex min-h-[72px] items-center justify-between gap-3 px-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={openDrawer}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="admin-nav-drawer"
                className="shrink-0 rounded-xl border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-[#F8FAFC] lg:hidden cursor-pointer"
              >
                <AdminIcon name="menu" className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="hidden lg:inline-flex shrink-0 rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition cursor-pointer"
              >
                <AdminIcon
                  name={sidebarCollapsed ? "sidebarExpand" : "sidebarCollapse"}
                  className="h-4.5 w-4.5"
                />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm text-[#64748B]">
                <span className="hidden sm:inline">Admin</span>
                <span className="hidden sm:inline">/</span>
                <span className="truncate font-semibold text-[#0F172A]">{title}</span>
              </div>
            </div>

            <label className="relative hidden w-full max-w-sm md:block">
              <span className="sr-only">Global admin search</span>
              <AdminIcon
                name="search"
                className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#64748B]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Quick search scholarships, users..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition"
              />
            </label>

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                title="Refresh dashboard data"
                aria-label="Refresh dashboard data"
                className="rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:opacity-50 transition cursor-pointer"
              >
                <AdminIcon
                  name="refresh"
                  className={`h-4.5 w-4.5 ${loading ? "animate-spin text-[#2563EB]" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/applications")}
                className="relative rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition cursor-pointer"
                aria-label="View pending applications"
              >
                <AdminIcon name="bell" className="h-4.5 w-4.5" />
                {(stats?.pendingApplications > 0 || stats?.publicationRequests > 0) && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#10B981] ring-2 ring-white" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setEditingScholarship(null)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#1E3A8A] transition cursor-pointer"
              >
                <AdminIcon name="plus" className="h-4 w-4" />
                <span>Add Scholarship</span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/admin/settings")}
                className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 pl-1.5 pr-3 hover:border-blue-200 transition cursor-pointer"
                title="Admin profile & settings"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1E3A8A] text-xs font-bold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || "A"}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-xs font-semibold text-[#0F172A] leading-tight">
                    {user?.name || "Admin"}
                  </span>
                  <span className="block text-[11px] text-[#64748B] leading-tight">
                    {user?.email || "Super Admin"}
                  </span>
                </span>
              </button>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] px-4 py-2.5 md:hidden">
            <label className="relative block w-full">
              <AdminIcon
                name="search"
                className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#64748B]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Quick search scholarships, users..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
              />
            </label>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                {title}
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">{subtitle}</p>
            </div>
            {["overview", "scholarships"].includes(currentTab) && (
              <button
                type="button"
                onClick={() => setEditingScholarship(null)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#1E3A8A] transition sm:hidden cursor-pointer"
              >
                <AdminIcon name="plus" className="h-4 w-4" />
                Add Scholarship
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#EF4444]"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="rounded-lg p-1 hover:bg-red-100 cursor-pointer"
              >
                <AdminIcon name="close" className="h-4 w-4" />
              </button>
            </div>
          )}

          {loading && stats && (
            <div className="mb-6 space-y-6">
              {currentTab === "overview" && <KpiSkeletonRow />}
              {["overview", "scholarships"].includes(currentTab) && <TableSkeleton rows={4} />}
            </div>
          )}

          {!loading && currentTab === "overview" && (
            <DashboardOverview
              stats={stats}
              scholarships={scholarships}
              search={search}
              onView={setViewingScholarship}
              onEdit={setEditingScholarship}
              onDelete={setDeletingScholarship}
              onToggle={toggleScholarship}
              onCreate={() => setEditingScholarship(null)}
              onNavigate={(path) => navigate(path)}
            />
          )}

          {!loading && currentTab === "scholarships" && (
            <ScholarshipManagementTable
              scholarships={scholarships}
              globalSearch={search}
              onView={setViewingScholarship}
              onEdit={setEditingScholarship}
              onDelete={setDeletingScholarship}
              onToggle={toggleScholarship}
              onCreate={() => setEditingScholarship(null)}
            />
          )}

          {["students", "providers"].includes(currentTab) && (
            <AdminUsersView
              initialRole={currentTab}
              students={students}
              providers={providers}
              search={search}
              onSelectSubTab={(sub) => navigate(`/admin/${sub}`)}
              onToggleAccount={toggleAccountStatus}
              onVerifyProvider={verifyProvider}
            />
          )}

          {currentTab === "publication-requests" && (
            <PublicationRequestsView
              requests={publicationRequests}
              onReview={reviewPublication}
            />
          )}

          {currentTab === "applications" && (
            <ApplicationsView
              applications={applications}
              search={search}
              onStatusChange={updateApplicationStatus}
              savingApplication={savingApplication}
            />
          )}

          {currentTab === "recommendations" && <RecommendationsView stats={stats} />}

          {currentTab === "categories" && (
            <CategoriesSystemView
              categories={categories}
              settings={systemSettings}
              onCreateCategory={createCategory}
              onToggleCategory={toggleCategory}
              onDeleteCategory={deleteCategory}
              onSaveSettings={saveSystemSettings}
              onNotify={notify}
            />
          )}

          {currentTab === "complaints" && (
            <ComplaintsView complaints={complaints} onUpdate={updateComplaint} />
          )}

          {currentTab === "activity" && <ActivityView activities={activities} />}

          {currentTab === "reports" && (
            <ReportsView stats={stats} applications={applications} />
          )}

          {currentTab === "settings" && (
            <AdminSettingsView user={user} onLogout={handleLogout} onNotify={notify} />
          )}
        </main>
      </div>

      {/* Add / Edit Scholarship Slide-Over Drawer */}
      <ScholarshipFormDrawer
        scholarship={editingScholarship}
        categories={categories}
        onClose={() => setEditingScholarship(undefined)}
        onSaved={async (message) => {
          setEditingScholarship(undefined);
          await loadData();
          notify(message, "success");
        }}
      />

      {/* View Scholarship Details Drawer */}
      <ScholarshipViewModal
        scholarship={viewingScholarship}
        onClose={() => setViewingScholarship(null)}
        onEdit={(scholarship) => setEditingScholarship(scholarship)}
      />

      {/* Delete Scholarship Confirmation Modal */}
      <ConfirmDeleteScholarshipModal
        scholarship={deletingScholarship}
        deleting={deletingInProgress}
        onCancel={() => setDeletingScholarship(null)}
        onConfirm={confirmDeleteScholarship}
      />

      {/* Top-layer Toast Notifications */}
      <AdminToastStack
        toasts={toasts}
        onDismiss={dismissToast}
        onPauseTimer={pauseToastTimer}
        onResumeTimer={resumeToastTimer}
        suppressTopLayer={anyModalOpen}
      />
    </div>
  );
}
