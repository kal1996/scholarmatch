import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  DEGREE_LABELS,
  formatDate,
  daysLeft,
  formatFunding,
} from "../providerConstants";

export default function ProviderScholarshipsView({
  scholarships = [],
  applications = [],
  isProviderVerified = false,
  onOpenCreateScholarship,
  onOpenEditScholarship,
  onDuplicateScholarship,
  onToggleStatus,
  onOpenDeleteModal,
  onFilterApplicationsByScholarship,
}) {
  const [filter, setFilter] = useState("ALL"); // 'ALL' | 'ACTIVE' | 'INACTIVE'
  const [search, setSearch] = useState("");
  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'table'

  const filteredScholarships = useMemo(() => {
    return scholarships.filter((s) => {
      if (filter === "ACTIVE" && !s.isActive) return false;
      if (filter === "INACTIVE" && s.isActive) return false;
      if (degreeFilter !== "ALL" && s.degreeLevel !== degreeFilter) return false;

      if (search.trim()) {
        const query = search.toLowerCase();
        const titleMatch = s.title?.toLowerCase().includes(query);
        const fieldMatch = s.fieldOfStudy?.toLowerCase().includes(query);
        const countryMatch = s.country?.toLowerCase().includes(query);
        const providerMatch = s.provider?.toLowerCase().includes(query);
        if (!titleMatch && !fieldMatch && !countryMatch && !providerMatch) {
          return false;
        }
      }
      return true;
    });
  }, [scholarships, filter, degreeFilter, search]);

  const activeCount = scholarships.filter((s) => s.isActive).length;
  const inactiveCount = scholarships.length - activeCount;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Action & Search Bar */}
      <div className="card p-4 sm:p-5 bg-white space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Status Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter("ALL")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                filter === "ALL"
                  ? "bg-brand-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All ({scholarships.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("ACTIVE")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                filter === "ACTIVE"
                  ? "bg-emerald-600 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("INACTIVE")}
              className={`chip cursor-pointer py-1.5 px-3 text-xs ${
                filter === "INACTIVE"
                  ? "bg-slate-700 text-white font-bold"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Inactive / Closed ({inactiveCount})
            </button>
          </div>

          {/* Right: Search, Degree Filter & Post Button */}
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
              className="input py-2 text-xs w-full sm:w-36"
            >
              <option value="ALL">All Degrees</option>
              <option value="DIPLOMA">Diploma</option>
              <option value="BACHELOR">Bachelor's</option>
              <option value="MASTER">Master's</option>
              <option value="PHD">PhD</option>
            </select>

            <div className="relative flex-1 sm:w-64">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, field, country..."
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

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Grid view"
                className={`p-1.5 rounded-lg text-xs transition ${
                  viewMode === "grid"
                    ? "bg-white text-brand-600 shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                title="Table view"
                className={`p-1.5 rounded-lg text-xs transition ${
                  viewMode === "table"
                    ? "bg-white text-brand-600 shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenCreateScholarship}
              disabled={!isProviderVerified}
              title={!isProviderVerified ? "Admin verification is required before posting scholarships." : undefined}
              className="btn-primary text-xs px-4 py-2 shrink-0 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProviderVerified ? "+ Post Scholarship" : "🔒 Post Scholarship"}
            </button>
          </div>
        </div>
      </div>

      {/* Scholarships List */}
      {filteredScholarships.length === 0 ? (
        <div className="card p-12 text-center bg-white">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {scholarships.length === 0
              ? "You haven't posted any scholarships yet"
              : "No scholarships match your filters"}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {scholarships.length === 0
              ? "Publish your first scholarship program to start receiving applications from high-achieving scholars."
              : "Try clearing your search query or switching degree filter."}
          </p>
          {scholarships.length === 0 && (
            <button
              type="button"
              onClick={onOpenCreateScholarship}
              disabled={!isProviderVerified}
              title={!isProviderVerified ? "Admin verification is required before posting scholarships." : undefined}
              className="btn-primary mt-6 px-6 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProviderVerified ? "Post Your First Scholarship" : "🔒 Posting Locked"}
            </button>
          )}
        </div>
      ) : viewMode === "table" ? (
        /* Table View */
        <div className="card overflow-hidden bg-white border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Title & Details</th>
                  <th className="py-3 px-3">Degree & Major</th>
                  <th className="py-3 px-3">Award Value</th>
                  <th className="py-3 px-3">Deadline</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Applicants</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredScholarships.map((s) => {
                  const days = daysLeft(s.deadline);
                  const appCount = applications.filter(
                    (a) => a.scholarshipId === s.id
                  ).length;

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 max-w-xs">
                        <Link
                          to={`/scholarships/${s.id}`}
                          className="font-bold text-slate-900 hover:text-brand-600 block line-clamp-1"
                        >
                          {s.title}
                        </Link>
                        <span className="text-[11px] text-slate-400">
                          {s.country || "Global"}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-800 block">
                          {DEGREE_LABELS[s.degreeLevel] || s.degreeLevel || "Any"}
                        </span>
                        <span className="text-slate-500 text-[11px]">
                          {s.fieldOfStudy || "All fields"}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-extrabold text-slate-900">
                        {formatFunding(s.fundingAmount, s.currency)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`font-semibold ${
                            days < 0
                              ? "text-red-600"
                              : days <= 7
                              ? "text-amber-600"
                              : "text-slate-700"
                          }`}
                        >
                          {days < 0 ? "Closed" : `${days}d left`}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {formatDate(s.deadline)}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(s)}
                          disabled={s.publicationStatus === "PENDING" || s.publicationStatus === "REJECTED"}
                          className={`chip py-0.5 px-2 text-[10px] font-bold cursor-pointer disabled:cursor-not-allowed ${
                            s.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {s.publicationStatus === "PENDING"
                            ? "Pending review"
                            : s.publicationStatus === "REJECTED"
                            ? "Rejected · Edit to resubmit"
                            : s.isActive
                            ? "● Active"
                            : "Inactive"}
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => onFilterApplicationsByScholarship(s.id)}
                          className="font-bold text-brand-600 hover:underline"
                        >
                          {appCount} {appCount === 1 ? "applicant" : "applicants"}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenEditScholarship(s)}
                            className="btn-secondary text-[11px] px-2.5 py-1"
                            title="Edit scholarship"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateScholarship(s)}
                            className="btn-secondary text-[11px] px-2 py-1"
                            title="Duplicate as draft"
                          >
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenDeleteModal(s)}
                            className="text-slate-400 hover:text-red-600 p-1 rounded-lg"
                            title="Delete / Deactivate"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredScholarships.map((s) => {
            const days = daysLeft(s.deadline);
            const appCount = applications.filter(
              (a) => a.scholarshipId === s.id
            ).length;

            return (
              <div
                key={s.id}
                className="card card-hover flex flex-col justify-between border-slate-200/90 relative overflow-hidden bg-white"
              >
                {s.imageURL && (
                  <img
                    src={s.imageURL}
                    alt=""
                    className="-mx-6 -mt-6 mb-4 h-32 w-[calc(100%+3rem)] object-cover"
                  />
                )}
                {/* Top status stripe */}
                <div
                  className={`h-1.5 absolute top-0 left-0 right-0 ${
                    s.isActive ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />

                <div>
                  {/* Status Badges */}
                  <div className="flex items-start justify-between gap-2 mb-2 pt-1">
                    <span
                      className={`chip text-[11px] font-bold ${
                        s.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {s.publicationStatus === "PENDING"
                        ? "Pending admin review"
                        : s.publicationStatus === "REJECTED"
                        ? "Rejected · Edit to resubmit"
                        : s.publicationStatus === "DRAFT"
                        ? "Draft"
                        : s.isActive
                        ? "● Active Listing"
                        : "Inactive"}
                    </span>

                    <span
                      className={`chip text-[11px] ${
                        days < 0
                          ? "bg-red-50 text-red-700 font-bold"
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
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-2 mt-1 hover:text-brand-600 transition">
                    <Link to={`/scholarships/${s.id}`}>{s.title}</Link>
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-slate-600 line-clamp-2">
                    {s.description}
                  </p>

                  {/* Attribute tags */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs">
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
                      <button
                        type="button"
                        onClick={() => onFilterApplicationsByScholarship(s.id)}
                        className="font-extrabold text-brand-600 text-sm hover:underline"
                      >
                        {appCount} {appCount === 1 ? "student" : "students"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(s)}
                    disabled={s.publicationStatus === "PENDING" || s.publicationStatus === "REJECTED"}
                    className={`text-xs font-semibold px-2.5 py-1.5 rounded-xl transition ${
                      s.isActive
                        ? "text-slate-500 hover:text-amber-700 hover:bg-amber-50"
                        : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                  {s.publicationStatus === "PENDING"
                    ? "Pending review"
                    : s.publicationStatus === "REJECTED"
                    ? "Edit to resubmit"
                    : s.isActive
                    ? "Deactivate"
                    : "Activate"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDuplicateScholarship(s)}
                      className="btn-secondary text-xs px-2.5 py-1.5"
                      title="Duplicate as draft copy"
                    >
                      Copy
                    </button>
                    <Link
                      to={`/scholarships/${s.id}`}
                      className="btn-secondary text-xs px-2.5 py-1.5"
                      title="Preview public listing"
                    >
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => onOpenEditScholarship(s)}
                      className="btn-primary text-xs px-3 py-1.5"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDeleteModal(s)}
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg transition"
                      title="Delete scholarship"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
