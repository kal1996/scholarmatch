import { useEffect, useState, useMemo } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";
import {
  DEGREE_LABELS,
  APPLICATION_STATUSES,
  formatDate,
  daysLeft,
  formatFunding,
  readApiError,
} from "../../components/provider/providerConstants";
import OrganizationProfileModal from "../../components/provider/OrganizationProfileModal";
import ScholarshipModal from "../../components/provider/ScholarshipModal";
import ApplicantReviewModal from "../../components/provider/ApplicantReviewModal";

export default function ProviderDashboard() {
  const { user } = useAuth();

  // Data states
  const [profile, setProfile] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialTab = useMemo(() => {
    if (location.pathname.endsWith("/profile")) return "profile";
    if (location.pathname.endsWith("/applications")) return "applications";
    const tabParam = searchParams.get("tab");
    if (tabParam && ["scholarships", "applications", "profile"].includes(tabParam)) {
      return tabParam;
    }
    return "scholarships";
  }, [location.pathname, searchParams]);

  // Tabs & filters
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (location.pathname.endsWith("/profile")) setActiveTab("profile");
    else if (location.pathname.endsWith("/applications")) setActiveTab("applications");
    else if (location.pathname.endsWith("/scholarships")) setActiveTab("scholarships");
  }, [location.pathname]);

  const [scholarshipFilter, setScholarshipFilter] = useState("ALL"); // 'ALL' | 'ACTIVE' | 'INACTIVE'
  const [scholarshipSearch, setScholarshipSearch] = useState("");

  const [applicationStatusFilter, setApplicationStatusFilter] = useState("ALL");
  const [selectedScholarshipForApps, setSelectedScholarshipForApps] = useState("ALL");
  const [applicantSearch, setApplicantSearch] = useState("");

  // Modals state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isScholarshipModalOpen, setIsScholarshipModalOpen] = useState(false);
  const [editingScholarship, setEditingScholarship] = useState(null);
  const [reviewingApplication, setReviewingApplication] = useState(null);

  // Toast feedback
  const [toasts, setToasts] = useState([]);

  function addToast(message, type = "success") {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }

  // Load provider data
  async function loadDashboardData() {
    setError("");
    try {
      const [profRes, scholRes, appRes] = await Promise.allSettled([
        api.get("/organizer/profile"),
        api.get("/organizer/scholarships"),
        api.get("/organizer/applications"),
      ]);

      if (profRes.status === "fulfilled") {
        setProfile(profRes.value.data.profile);
      } else if (profRes.reason?.response?.status === 404) {
        setProfile(null); // needs setup
      }

      if (scholRes.status === "fulfilled") {
        setScholarships(scholRes.value.data.scholarships || []);
      }

      if (appRes.status === "fulfilled") {
        setApplications(appRes.value.data.applications || []);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load all dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Compute KPI stats
  const stats = useMemo(() => {
    const totalScholarships = scholarships.length;
    const activeScholarships = scholarships.filter((s) => s.isActive).length;
    const totalApplications = applications.length;
    const pendingReviews = applications.filter(
      (a) => a.status === "PENDING" || a.status === "UNDER_REVIEW"
    ).length;
    const acceptedCount = applications.filter((a) => a.status === "ACCEPTED").length;
    const totalFunding = scholarships.reduce(
      (sum, s) => sum + (s.fundingAmount ? Number(s.fundingAmount) : 0),
      0
    );

    return {
      totalScholarships,
      activeScholarships,
      totalApplications,
      pendingReviews,
      acceptedCount,
      totalFunding,
    };
  }, [scholarships, applications]);

  // Filtered scholarships
  const filteredScholarships = useMemo(() => {
    return scholarships.filter((s) => {
      if (scholarshipFilter === "ACTIVE" && !s.isActive) return false;
      if (scholarshipFilter === "INACTIVE" && s.isActive) return false;
      if (scholarshipSearch.trim()) {
        const query = scholarshipSearch.toLowerCase();
        const titleMatch = s.title?.toLowerCase().includes(query);
        const fieldMatch = s.fieldOfStudy?.toLowerCase().includes(query);
        const countryMatch = s.country?.toLowerCase().includes(query);
        if (!titleMatch && !fieldMatch && !countryMatch) return false;
      }
      return true;
    });
  }, [scholarships, scholarshipFilter, scholarshipSearch]);

  // Filtered applications
  const filteredApplications = useMemo(() => {
    return applications.filter((a) => {
      if (
        applicationStatusFilter !== "ALL" &&
        a.status !== applicationStatusFilter
      ) {
        return false;
      }
      if (
        selectedScholarshipForApps !== "ALL" &&
        String(a.scholarshipId) !== String(selectedScholarshipForApps)
      ) {
        return false;
      }
      if (applicantSearch.trim()) {
        const query = applicantSearch.toLowerCase();
        const nameMatch = a.user?.name?.toLowerCase().includes(query);
        const emailMatch = a.user?.email?.toLowerCase().includes(query);
        const uniMatch = a.user?.profile?.university?.toLowerCase().includes(query);
        if (!nameMatch && !emailMatch && !uniMatch) return false;
      }
      return true;
    });
  }, [applications, applicationStatusFilter, selectedScholarshipForApps, applicantSearch]);

  // Handlers
  async function handleToggleScholarshipStatus(scholarship) {
    try {
      const nextActive = !scholarship.isActive;
      const res = await api.put(`/organizer/scholarships/${scholarship.id}`, {
        isActive: nextActive,
      });
      const updated = res.data?.scholarship || { ...scholarship, isActive: nextActive };
      setScholarships((prev) =>
        prev.map((s) => (s.id === scholarship.id ? updated : s))
      );
      addToast(
        `Scholarship "${scholarship.title}" is now ${nextActive ? "Active" : "Deactivated"}.`
      );
    } catch (err) {
      addToast(readApiError(err, "Failed to update scholarship status."), "error");
    }
  }

  function handleOpenCreateScholarship() {
    if (!profile) {
      addToast("Please create your Organization Profile first before posting a scholarship.", "error");
      setIsProfileModalOpen(true);
      return;
    }
    setEditingScholarship(null);
    setIsScholarshipModalOpen(true);
  }

  function handleOpenEditScholarship(s) {
    setEditingScholarship(s);
    setIsScholarshipModalOpen(true);
  }

  function handleScholarshipSaved(saved) {
    if (editingScholarship) {
      setScholarships((prev) =>
        prev.map((item) => (item.id === saved.id ? saved : item))
      );
      addToast("Scholarship updated successfully!");
    } else {
      setScholarships((prev) => [saved, ...prev]);
      addToast("New scholarship posted successfully!");
    }
  }

  function handleProfileSaved(saved) {
    setProfile(saved);
    addToast("Organization profile saved successfully!");
  }

  function handleApplicationStatusUpdated(updatedApp) {
    setApplications((prev) =>
      prev.map((a) => (a.id === updatedApp.id ? updatedApp : a))
    );
    if (reviewingApplication?.id === updatedApp.id) {
      setReviewingApplication(updatedApp);
    }
    addToast(`Applicant status updated to ${updatedApp.status}.`);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 py-12">
        <div className="container-page space-y-6">
          <div className="skeleton h-44 w-full rounded-3xl" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-28 rounded-3xl" />
            ))}
          </div>
          <div className="skeleton h-96 rounded-3xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      {/* Toast Notification Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-2xl shadow-lift border text-sm font-medium animate-pop pointer-events-auto flex items-center justify-between gap-3 ${
              toast.type === "error"
                ? "bg-red-50 text-red-900 border-red-200"
                : "bg-white text-slate-800 border-slate-200"
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Top Banner / Welcome Header */}
      <section className="bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 text-white pt-10 pb-16 px-4">
        <div className="container-page">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="chip bg-white/10 text-brand-200 border border-white/10">
                  Scholarship Provider Portal
                </span>
                {profile ? (
                  <span className="chip bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    ✓ Verified Organization
                  </span>
                ) : (
                  <span className="chip bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    ⚠ Profile Setup Needed
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {profile?.organizationName || user?.name || "Organization"}
              </h1>
              <p className="mt-2 text-brand-200 max-w-2xl text-sm sm:text-base">
                Manage your scholarship programs, track student applications, and award funding to outstanding talent.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setRefreshing(true);
                  loadDashboardData();
                }}
                disabled={refreshing}
                className="btn-secondary bg-white/10 text-white hover:bg-white/20 border-white/20 px-4 py-2.5"
                title="Refresh dashboard data"
              >
                <svg
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                {refreshing ? "Syncing..." : "Sync"}
              </button>

              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="btn-secondary bg-white text-slate-800 hover:bg-slate-100 border-none px-4 py-2.5"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                {profile ? "Organization Settings" : "Setup Profile"}
              </button>

              <button
                type="button"
                onClick={handleOpenCreateScholarship}
                className="btn-primary bg-emerald-500 hover:bg-emerald-600 text-white shadow-soft px-5 py-2.5"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Post New Scholarship
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body with Negative Margin to overlap Header */}
      <div className="container-page -mt-8 space-y-6">
        {/* Onboarding Alert if Profile Missing */}
        {!profile && (
          <div className="rounded-3xl border-2 border-amber-300 bg-amber-50/95 p-6 shadow-lift flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pop">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-bold text-amber-900">
                  Complete Your Organization Profile
                </h3>
                <p className="mt-1 text-sm text-amber-800 max-w-xl">
                  Before publishing scholarships or reviewing applications, please specify your organization name, country, and contact info.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              className="btn-primary bg-amber-600 hover:bg-amber-700 text-white shrink-0 px-5 py-2.5"
            >
              Setup Profile Now
            </button>
          </div>
        )}

        {/* KPI Metrics Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="card p-4 sm:p-5 card-hover">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Total Listed
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {stats.totalScholarships}
              </span>
              <span className="chip bg-brand-50 text-brand-700">All</span>
            </div>
          </div>

          <div className="card p-4 sm:p-5 card-hover">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Active Programs
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
                {stats.activeScholarships}
              </span>
              <span className="chip bg-emerald-50 text-emerald-700">Live</span>
            </div>
          </div>

          <div className="card p-4 sm:p-5 card-hover">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Applications
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-brand-600">
                {stats.totalApplications}
              </span>
              <span className="chip bg-brand-50 text-brand-700">Submissions</span>
            </div>
          </div>

          <div className="card p-4 sm:p-5 card-hover">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Needs Review
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
                {stats.pendingReviews}
              </span>
              <span className="chip bg-amber-50 text-amber-700">Action</span>
            </div>
          </div>

          <div className="card p-4 sm:p-5 card-hover">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Scholars Awarded
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">
                {stats.acceptedCount}
              </span>
              <span className="chip bg-indigo-50 text-indigo-700">Accepted</span>
            </div>
          </div>

          <div className="card p-4 sm:p-5 card-hover">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Funding Offered
            </span>
            <div className="mt-2">
              <span className="text-xl sm:text-2xl font-extrabold text-slate-900 block truncate">
                ${stats.totalFunding.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400">Total Program Value</span>
            </div>
          </div>
        </section>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab("scholarships")}
            className={`pb-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === "scholarships"
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>My Scholarships</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-medium">
              {scholarships.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`pb-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === "applications"
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>Applications & Applicants</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                stats.pendingReviews > 0
                  ? "bg-amber-100 text-amber-800 font-bold"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {applications.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`pb-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === "profile"
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>Organization Profile</span>
          </button>
        </div>

        {/* ========================================================
            TAB 1: SCHOLARSHIPS MANAGEMENT
            ======================================================== */}
        {activeTab === "scholarships" && (
          <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setScholarshipFilter("ALL")}
                  className={`chip cursor-pointer py-1.5 px-3 ${
                    scholarshipFilter === "ALL"
                      ? "bg-brand-600 text-white font-bold"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  All ({scholarships.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScholarshipFilter("ACTIVE")}
                  className={`chip cursor-pointer py-1.5 px-3 ${
                    scholarshipFilter === "ACTIVE"
                      ? "bg-emerald-600 text-white font-bold"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  Active ({stats.activeScholarships})
                </button>
                <button
                  type="button"
                  onClick={() => setScholarshipFilter("INACTIVE")}
                  className={`chip cursor-pointer py-1.5 px-3 ${
                    scholarshipFilter === "INACTIVE"
                      ? "bg-slate-700 text-white font-bold"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  Inactive ({scholarships.length - stats.activeScholarships})
                </button>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-72">
                  <input
                    type="text"
                    value={scholarshipSearch}
                    onChange={(e) => setScholarshipSearch(e.target.value)}
                    placeholder="Search by title, major, country..."
                    className="input py-2 pl-9 text-xs"
                  />
                  <svg
                    className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreateScholarship}
                  className="btn-primary text-xs px-4 py-2 shrink-0"
                >
                  + Post Scholarship
                </button>
              </div>
            </div>

            {/* Scholarships List */}
            {filteredScholarships.length === 0 ? (
              <div className="card p-12 text-center bg-white">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {scholarships.length === 0
                    ? "You haven't posted any scholarships yet"
                    : "No scholarships match your filters"}
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                  {scholarships.length === 0
                    ? "Start creating scholarship programs to attract qualified students worldwide."
                    : "Try clearing your search query or switching tabs."}
                </p>
                {scholarships.length === 0 && (
                  <button
                    type="button"
                    onClick={handleOpenCreateScholarship}
                    className="btn-primary mt-6 px-6 py-2.5"
                  >
                    Post Your First Scholarship
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredScholarships.map((s) => {
                  const days = daysLeft(s.deadline);
                  const appCount = applications.filter(
                    (a) => a.scholarshipId === s.id
                  ).length;

                  return (
                    <div
                      key={s.id}
                      className="card card-hover flex flex-col justify-between border-slate-200/90 relative overflow-hidden"
                    >
                      {/* Top status stripe */}
                      <div
                        className={`h-1.5 absolute top-0 left-0 right-0 ${
                          s.isActive ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                      />

                      <div>
                        {/* Header & Badges */}
                        <div className="flex items-start justify-between gap-3 mb-2 pt-1">
                          <span
                            className={`chip text-[11px] font-bold ${
                              s.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {s.isActive ? "● Active Listing" : "Inactive / Closed"}
                          </span>

                          <span
                            className={`chip text-[11px] ${
                              days < 0
                                ? "bg-red-50 text-red-700"
                                : days <= 7
                                ? "bg-amber-50 text-amber-700 font-bold"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {days < 0
                              ? "Expired"
                              : days === 0
                              ? "Due Today"
                              : `${days}d left`}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-lg font-bold text-slate-900 line-clamp-2 mt-1 hover:text-brand-600 transition">
                          <Link to={`/scholarships/${s.id}`}>{s.title}</Link>
                        </h3>

                        <p className="mt-2 text-xs leading-5 text-slate-600 line-clamp-2">
                          {s.description}
                        </p>

                        {/* Attribute tags */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {s.degreeLevel && (
                            <span className="chip bg-brand-50 text-brand-700 font-medium">
                              {DEGREE_LABELS[s.degreeLevel] || s.degreeLevel}
                            </span>
                          )}
                          {s.fieldOfStudy && (
                            <span className="chip bg-slate-100 text-slate-700">
                              {s.fieldOfStudy}
                            </span>
                          )}
                          {s.country && (
                            <span className="chip bg-slate-100 text-slate-700">
                              📍 {s.country}
                            </span>
                          )}
                          {s.minimumGPA && (
                            <span className="chip bg-slate-100 text-slate-700">
                              GPA {Number(s.minimumGPA).toFixed(1)}+
                            </span>
                          )}
                        </div>

                        {/* Funding and Stats Box */}
                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 text-xs">
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase font-bold">
                              Award Value
                            </span>
                            <span className="font-extrabold text-slate-900 text-sm">
                              {formatFunding(s.fundingAmount, s.currency)}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[10px] uppercase font-bold">
                              Applicants
                            </span>
                            <span className="font-extrabold text-brand-600 text-sm">
                              {appCount} {appCount === 1 ? "student" : "students"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleScholarshipStatus(s)}
                          className={`text-xs font-semibold px-2.5 py-1.5 rounded-xl transition ${
                            s.isActive
                              ? "text-slate-500 hover:text-red-600 hover:bg-red-50"
                              : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                          }`}
                        >
                          {s.isActive ? "Deactivate" : "Activate"}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/scholarships/${s.id}`}
                            className="btn-secondary text-xs px-3 py-1.5"
                          >
                            Preview
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenEditScholarship(s)}
                            className="btn-primary text-xs px-3.5 py-1.5"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 2: APPLICATIONS REVIEW DESK
            ======================================================== */}
        {activeTab === "applications" && (
          <div className="space-y-6">
            {/* Filter and Search Bar */}
            <div className="card p-4 space-y-4 bg-white">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setApplicationStatusFilter("ALL")}
                    className={`chip cursor-pointer py-1.5 px-3 ${
                      applicationStatusFilter === "ALL"
                        ? "bg-brand-600 text-white font-bold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    All ({applications.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplicationStatusFilter("PENDING")}
                    className={`chip cursor-pointer py-1.5 px-3 ${
                      applicationStatusFilter === "PENDING"
                        ? "bg-amber-600 text-white font-bold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    Pending (
                    {applications.filter((a) => a.status === "PENDING").length}
                    )
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplicationStatusFilter("UNDER_REVIEW")}
                    className={`chip cursor-pointer py-1.5 px-3 ${
                      applicationStatusFilter === "UNDER_REVIEW"
                        ? "bg-sky-600 text-white font-bold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    In Review (
                    {
                      applications.filter((a) => a.status === "UNDER_REVIEW")
                        .length
                    }
                    )
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplicationStatusFilter("ACCEPTED")}
                    className={`chip cursor-pointer py-1.5 px-3 ${
                      applicationStatusFilter === "ACCEPTED"
                        ? "bg-emerald-600 text-white font-bold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    Accepted (
                    {applications.filter((a) => a.status === "ACCEPTED").length}
                    )
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplicationStatusFilter("REJECTED")}
                    className={`chip cursor-pointer py-1.5 px-3 ${
                      applicationStatusFilter === "REJECTED"
                        ? "bg-red-600 text-white font-bold"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    Declined (
                    {applications.filter((a) => a.status === "REJECTED").length}
                    )
                  </button>
                </div>

                {/* Search & Program Dropdown */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <select
                    value={selectedScholarshipForApps}
                    onChange={(e) => setSelectedScholarshipForApps(e.target.value)}
                    className="input py-2 text-xs w-full sm:w-56"
                  >
                    <option value="ALL">All Scholarships</option>
                    {scholarships.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>

                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      value={applicantSearch}
                      onChange={(e) => setApplicantSearch(e.target.value)}
                      placeholder="Search applicant name, email..."
                      className="input py-2 pl-9 text-xs"
                    />
                    <svg
                      className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Applications Table / Cards */}
            {filteredApplications.length === 0 ? (
              <div className="card p-12 text-center bg-white">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  No applications found
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {applications.length === 0
                    ? "As students apply for your scholarships, their submissions and documents will appear here."
                    : "No submissions matched the selected criteria or search term."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredApplications.map((app) => {
                  const statusConfig =
                    APPLICATION_STATUSES[app.status] || APPLICATION_STATUSES.PENDING;
                  const profileData = app.user?.profile || {};

                  return (
                    <div
                      key={app.id}
                      className="card card-hover p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-slate-200"
                    >
                      {/* Left: Applicant info */}
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-base shrink-0 shadow-soft">
                          {app.user?.name?.charAt(0).toUpperCase() || "S"}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-bold text-slate-900">
                              {app.user?.name}
                            </h4>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusConfig.bgClass}`}
                            >
                              {statusConfig.label}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 mt-0.5">
                            {app.user?.email} • Applied on {formatDate(app.appliedAt)}
                          </p>

                          {/* Academic meta */}
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                            {profileData.university && (
                              <span className="chip bg-slate-100">
                                🎓 {profileData.university}
                              </span>
                            )}
                            {profileData.major && (
                              <span className="chip bg-slate-100">
                                📚 {profileData.major}
                              </span>
                            )}
                            {profileData.degreeLevel && (
                              <span className="chip bg-brand-50 text-brand-700">
                                {DEGREE_LABELS[profileData.degreeLevel] ||
                                  profileData.degreeLevel}
                              </span>
                            )}
                            {profileData.gpa && (
                              <span className="chip bg-emerald-50 text-emerald-700 font-semibold">
                                GPA {Number(profileData.gpa).toFixed(2)}
                              </span>
                            )}
                            {profileData.country && (
                              <span className="chip bg-slate-100">
                                📍 {profileData.country}
                              </span>
                            )}
                          </div>

                          {/* Target scholarship pill */}
                          <p className="mt-2 text-xs text-slate-500">
                            Target Program:{" "}
                            <span className="font-semibold text-slate-800">
                              {app.scholarship?.title}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Right: Quick actions */}
                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        {app.documentURL && (
                          <a
                            href={app.documentURL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary text-xs px-3 py-2"
                            title="Open external attachment"
                          >
                            Portfolio ↗
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setReviewingApplication(app);
                          }}
                          className="btn-primary text-xs px-4 py-2"
                        >
                          Review & Decide
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 3: ORGANIZATION PROFILE & SETTINGS
            ======================================================== */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Organization Details Card */}
            <div className="lg:col-span-2 card p-6 bg-white space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Organization Information
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    This information is displayed publicly on scholarship detail pages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  className="btn-primary text-xs px-4 py-2"
                >
                  Edit Information
                </button>
              </div>

              {profile ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                      Organization Name
                    </span>
                    <span className="font-bold text-slate-900 text-base">
                      {profile.organizationName}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                      Country
                    </span>
                    <span className="font-semibold text-slate-900">
                      {profile.country || "Not specified"}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                      Official Website
                    </span>
                    {profile.website ? (
                      <a
                        href={profile.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-600 hover:underline font-semibold break-all"
                      >
                        {profile.website}
                      </a>
                    ) : (
                      <span className="text-slate-400 italic">Not specified</span>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                      Contact Email
                    </span>
                    <span className="font-semibold text-slate-900">
                      {profile.contactEmail || user?.email || "Not specified"}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2">
                    <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                      Contact Phone
                    </span>
                    <span className="font-semibold text-slate-900">
                      {profile.phone || "Not specified"}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 sm:col-span-2">
                    <span className="text-xs font-bold uppercase text-slate-400 block mb-1">
                      About Organization / Mission
                    </span>
                    <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                      {profile.description || "No mission statement or description provided yet."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                  <p className="text-sm text-slate-600 font-medium">
                    No profile information recorded yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsProfileModalOpen(true)}
                    className="btn-primary mt-4 text-xs px-5 py-2.5"
                  >
                    Setup Organization Profile
                  </button>
                </div>
              )}
            </div>

            {/* Right: Public Preview Card */}
            <div className="card p-6 bg-white space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Public Card Preview
              </span>
              <p className="text-xs text-slate-500">
                This is how prospective applicants will see your organization when browsing scholarship listings:
              </p>

              <div className="p-5 rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-white shadow-soft">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold text-lg shadow-soft">
                    {profile?.organizationName?.charAt(0).toUpperCase() || "O"}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">
                      {profile?.organizationName || "Your Organization"}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {profile?.country || "Global Provider"}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-600 line-clamp-3">
                  {profile?.description ||
                    "Committed to supporting deserving scholars worldwide through educational grants and mentorship."}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-brand-600 font-semibold">
                    {scholarships.length} Active {scholarships.length === 1 ? "Program" : "Programs"}
                  </span>
                  {profile?.website && (
                    <span className="text-slate-400 hover:text-brand-600">
                      Visit site ↗
                    </span>
                  )}
                </div>
              </div>

              {/* Provider Quick Tips */}
              <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4 space-y-2">
                <h5 className="text-xs font-bold text-brand-900 uppercase tracking-wider">
                  💡 Tips for Providers
                </h5>
                <ul className="text-xs text-brand-800 space-y-1.5 list-disc pl-4">
                  <li>Keep application deadlines realistic (at least 3-4 weeks).</li>
                  <li>Clear GPA and degree criteria boost matching accuracy.</li>
                  <li>Prompt status updates keep candidates motivated.</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <OrganizationProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        initialData={profile}
        onSaved={handleProfileSaved}
        isForcedSetup={false}
      />

      <ScholarshipModal
        isOpen={isScholarshipModalOpen}
        onClose={() => {
          setIsScholarshipModalOpen(false);
          setEditingScholarship(null);
        }}
        scholarship={editingScholarship}
        defaultProviderName={profile?.organizationName || user?.name || ""}
        onSuccess={handleScholarshipSaved}
      />

      <ApplicantReviewModal
        isOpen={Boolean(reviewingApplication)}
        onClose={() => setReviewingApplication(null)}
        application={reviewingApplication}
        onStatusUpdated={handleApplicationStatusUpdated}
      />
    </main>
  );
}
