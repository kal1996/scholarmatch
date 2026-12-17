import { useState, useMemo } from "react";
import {
  APPLICATION_STATUSES,
  DEGREE_LABELS,
  formatDate,
} from "../providerConstants";

export default function ProviderApplicationsView({
  applications = [],
  scholarships = [],
  onSelectApplication,
  onBulkUpdateStatus,
  initialScholarshipId = "ALL",
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [scholarshipFilter, setScholarshipFilter] = useState(initialScholarshipId);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("matchScore");

  // Multi-selection state
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Filtered & Sorted applications
  const filteredApplications = useMemo(() => {
    let result = applications.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (
        scholarshipFilter !== "ALL" &&
        String(a.scholarshipId) !== String(scholarshipFilter)
      ) {
        return false;
      }
      if (search.trim()) {
        const query = search.toLowerCase();
        const nameMatch = a.user?.name?.toLowerCase().includes(query);
        const emailMatch = a.user?.email?.toLowerCase().includes(query);
        const uniMatch = a.user?.profile?.university?.toLowerCase().includes(query);
        const majorMatch = a.user?.profile?.major?.toLowerCase().includes(query);
        const titleMatch = a.scholarship?.title?.toLowerCase().includes(query);
        if (!nameMatch && !emailMatch && !uniMatch && !majorMatch && !titleMatch) {
          return false;
        }
      }
      return true;
    });

    result.sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.appliedAt) - new Date(b.appliedAt);
      }
      if (sortBy === "gpa") {
        const gpaA = a.user?.profile?.gpa ? Number(a.user.profile.gpa) : 0;
        const gpaB = b.user?.profile?.gpa ? Number(b.user.profile.gpa) : 0;
        return gpaB - gpaA;
      }
      if (sortBy === "name") {
        return (a.user?.name || "").localeCompare(b.user?.name || "");
      }
      if (sortBy === "matchScore") {
        return (Number(b.matchScore) || 0) - (Number(a.matchScore) || 0);
      }
      // default: newest
      return new Date(b.appliedAt) - new Date(a.appliedAt);
    });

    return result;
  }, [applications, statusFilter, scholarshipFilter, search, sortBy]);

  // Handle Select All
  function handleToggleSelectAll() {
    if (selectedIds.length === filteredApplications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApplications.map((a) => a.id));
    }
  }

  function handleToggleSelectOne(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleBatchStatus(newStatus) {
    if (selectedIds.length === 0) return;
    setBulkProcessing(true);
    try {
      await onBulkUpdateStatus(selectedIds, newStatus);
      setSelectedIds([]);
    } finally {
      setBulkProcessing(false);
    }
  }

  // Export to CSV
  function handleExportCSV() {
    if (filteredApplications.length === 0) return;

    const headers = [
      "Application ID",
      "Applicant Name",
      "Applicant Email",
      "Phone",
      "Country",
      "University",
      "Degree Level",
      "Major",
      "GPA",
      "Target Scholarship",
      "Status",
      "Applied Date",
    ];

    const rows = filteredApplications.map((a) => {
      const p = a.user?.profile || {};
      return [
        a.id,
        `"${(a.user?.name || "").replace(/"/g, '""')}"`,
        `"${(a.user?.email || "").replace(/"/g, '""')}"`,
        `"${(p.phone || "").replace(/"/g, '""')}"`,
        `"${(p.country || "").replace(/"/g, '""')}"`,
        `"${(p.university || "").replace(/"/g, '""')}"`,
        `"${(p.degreeLevel || "").replace(/"/g, '""')}"`,
        `"${(p.major || "").replace(/"/g, '""')}"`,
        p.gpa || "",
        `"${(a.scholarship?.title || "").replace(/"/g, '""')}"`,
        a.status,
        formatDate(a.appliedAt),
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `scholarmatch_applicants_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Controls Card */}
      <div className="card p-4 sm:p-5 bg-white space-y-4">
        {/* Status Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("ALL")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                statusFilter === "ALL"
                  ? "bg-brand-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All ({applications.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("PENDING")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                statusFilter === "PENDING"
                  ? "bg-amber-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Pending ({applications.filter((a) => a.status === "PENDING").length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("UNDER_REVIEW")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                statusFilter === "UNDER_REVIEW"
                  ? "bg-sky-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              In Review ({applications.filter((a) => a.status === "UNDER_REVIEW").length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("SHORTLISTED")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                statusFilter === "SHORTLISTED"
                  ? "bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-white font-bold shadow-md shadow-sky-200/60"
                  : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
              }`}
            >
              Shortlisted ({applications.filter((a) => a.status === "SHORTLISTED").length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("ACCEPTED")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                statusFilter === "ACCEPTED"
                  ? "bg-emerald-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Accepted ({applications.filter((a) => a.status === "ACCEPTED").length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("REJECTED")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                statusFilter === "REJECTED"
                  ? "bg-red-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Declined ({applications.filter((a) => a.status === "REJECTED").length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredApplications.length === 0}
            className="btn-secondary text-xs px-3.5 py-2 shrink-0 flex items-center gap-1.5 self-start lg:self-center"
            title="Download applicant roster as CSV spreadsheet"
          >
            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export CSV
          </button>
        </div>

        {/* Secondary Filters Bar */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Target Program Filter */}
            <select
              value={scholarshipFilter}
              onChange={(e) => setScholarshipFilter(e.target.value)}
              className="input py-2 text-xs w-full sm:w-56"
            >
              <option value="ALL">All Scholarships ({scholarships.length})</option>
              {scholarships.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input py-2 text-xs w-full sm:w-40"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="matchScore">Sort: Highest Match Score</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="gpa">Sort: Highest GPA</option>
              <option value="name">Sort: Candidate Name</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search applicant name, email, university..."
              className="input py-2 pl-9 text-xs"
            />
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar (when rows selected) */}
      {selectedIds.length > 0 && (
        <div className="rounded-2xl bg-brand-900 text-white p-3.5 px-5 flex flex-wrap items-center justify-between gap-3 animate-pop shadow-lift">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span>Selected {selectedIds.length} candidate(s)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => handleBatchStatus("UNDER_REVIEW")}
              className="btn bg-sky-600 hover:bg-sky-700 text-white text-xs px-3 py-1.5 rounded-xl font-bold"
            >
              Mark In Review
            </button>
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => handleBatchStatus("ACCEPTED")}
              className="btn bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-xl font-bold"
            >
              Accept / Award
            </button>
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => handleBatchStatus("REJECTED")}
              className="btn bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded-xl font-bold"
            >
              Decline
            </button>
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => setSelectedIds([])}
              className="btn-ghost text-brand-200 hover:text-white text-xs py-1.5 px-2"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <div className="card p-12 text-center bg-white">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No applications found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {applications.length === 0
              ? "As students apply for your scholarships, their submissions and transcripts will appear here."
              : "No candidate submissions matched the selected filters."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Select all header */}
          <div className="flex items-center justify-between px-2 text-xs text-slate-500">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={
                  filteredApplications.length > 0 &&
                  selectedIds.length === filteredApplications.length
                }
                onChange={handleToggleSelectAll}
                className="rounded text-brand-600 focus:ring-brand-500 cursor-pointer"
              />
              <span className="font-semibold text-slate-700">Select All ({filteredApplications.length})</span>
            </label>
            <span>Showing {filteredApplications.length} candidate(s)</span>
          </div>

          {filteredApplications.map((app) => {
            const statusConfig =
              APPLICATION_STATUSES[app.status] || APPLICATION_STATUSES.PENDING;
            const profileData = app.user?.profile || {};
            const isSelected = selectedIds.includes(app.id);

            return (
              <div
                key={app.id}
                className={`card card-hover p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border transition bg-white ${
                  isSelected ? "border-brand-500 bg-brand-50/20" : "border-slate-200"
                }`}
              >
                {/* Left: Checkbox + Applicant details */}
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="pt-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelectOne(app.id)}
                      className="rounded text-brand-600 focus:ring-brand-500 cursor-pointer"
                    />
                  </div>

                  <div className="w-11 h-11 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-base shrink-0 shadow-soft">
                    {app.user?.name?.charAt(0).toUpperCase() || "S"}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-slate-900">
                        {app.user?.name}
                      </h4>
                      {Number.isFinite(Number(app.matchScore)) && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          {Math.round(Number(app.matchScore))}% match
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusConfig.bgClass}`}
                      >
                        {statusConfig.label}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {app.user?.email} • Applied {formatDate(app.appliedAt)}
                    </p>

                    {/* Academic meta chips */}
                    <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-slate-600">
                      {profileData.university && (
                        <span className="chip bg-slate-100 text-slate-700">
                          🎓 {profileData.university}
                        </span>
                      )}
                      {profileData.major && (
                        <span className="chip bg-slate-100 text-slate-700">
                          📚 {profileData.major}
                        </span>
                      )}
                      {profileData.degreeLevel && (
                        <span className="chip bg-brand-50 text-brand-700 font-semibold">
                          {DEGREE_LABELS[profileData.degreeLevel] || profileData.degreeLevel}
                        </span>
                      )}
                      {profileData.gpa && (
                        <span className="chip bg-emerald-50 text-emerald-700 font-bold">
                          GPA {Number(profileData.gpa).toFixed(2)}
                        </span>
                      )}
                      <span
                        className={`chip font-semibold ${
                          profileData.gpaMatchedInCv === true
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {profileData.gpaMatchedInCv === true
                          ? "✅ GPA Verified in CV"
                          : "⚠️ GPA Not Found in CV (Manual Check Required)"}
                      </span>
                      {profileData.country && (
                        <span className="chip bg-slate-100 text-slate-700">
                          📍 {profileData.country}
                        </span>
                      )}
                    </div>

                    {/* Target program pill */}
                    <p className="mt-2 text-xs text-slate-500">
                      Program:{" "}
                      <span className="font-semibold text-slate-800">
                        {app.scholarship?.title}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  {app.documentURL && (
                    <a
                      href={app.documentURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs px-3 py-2"
                      title="Open candidate external portfolio"
                    >
                      Portfolio ↗
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectApplication(app)}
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
  );
}
