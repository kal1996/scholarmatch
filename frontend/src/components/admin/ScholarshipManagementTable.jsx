import { useMemo, useState } from "react";
import {
  AdminIcon,
  DEGREE_LABELS,
  DEGREE_OPTIONS,
  formatAmount,
  formatDate,
  getScholarshipStatus,
} from "./adminConstants";

export default function ScholarshipManagementTable({
  scholarships,
  globalSearch = "",
  onView,
  onEdit,
  onDelete,
  onToggle,
  onCreate,
  compact = false,
}) {
  const [localSearch, setLocalSearch] = useState("");
  const [degreeFilter, setDegreeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const pageSize = compact ? 5 : 8;
  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return scholarships.filter((scholarship) => {
      const status = getScholarshipStatus(scholarship);

      if (statusFilter === "Active" && status !== "Active") return false;
      if (statusFilter === "Expired" && status !== "Expired") return false;
      if (statusFilter === "Pending" && status !== "Pending") return false;
      if (statusFilter === "Draft" && status !== "Draft" && status !== "Closed") return false;

      if (degreeFilter !== "ALL") {
        if (String(scholarship.degreeLevel || "").toUpperCase() !== degreeFilter) {
          return false;
        }
      }

      if (effectiveQuery) {
        const matches = [
          scholarship.title,
          scholarship.country,
          scholarship.provider,
          scholarship.organizer?.organizationName,
          scholarship.fieldOfStudy,
        ].some((value) => String(value || "").toLowerCase().includes(effectiveQuery));
        if (!matches) return false;
      }

      return true;
    });
  }, [scholarships, effectiveQuery, degreeFilter, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activePage = Math.min(page, pageCount);
  const visible = filtered.slice((activePage - 1) * pageSize, activePage * pageSize);
  const hasFilters = Boolean(localSearch.trim() || degreeFilter !== "ALL" || statusFilter !== "ALL");

  function resetFilters() {
    setLocalSearch("");
    setDegreeFilter("ALL");
    setStatusFilter("ALL");
    setPage(1);
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="admin-scholarships-table-title"
              className="text-base sm:text-lg font-bold text-[#0F172A]"
            >
              Manage Scholarships
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#64748B]">
              {filtered.length} of {scholarships.length} scholarship listings
            </p>
          </div>
          {onCreate && (
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#1E3A8A] transition cursor-pointer"
            >
              <AdminIcon name="plus" className="h-4 w-4" />
              Add New Scholarship
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Filter scholarships by title or country</span>
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#64748B]"
            />
            <input
              type="search"
              value={localSearch}
              onChange={(event) => {
                setLocalSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by scholarship title or country..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15 transition"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by degree level"
              value={degreeFilter}
              onChange={(event) => {
                setDegreeFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
            >
              <option value="ALL">All Degree Levels</option>
              {DEGREE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by scholarship status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Pending">Pending Approval</option>
              <option value="Draft">Draft / Closed</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby="admin-scholarships-table-title"
        className="admin-table-wrapper"
      >
        <table
          className="admin-table w-full text-left text-sm"
          style={{
            "--label-2": '"Degree"',
            "--label-3": '"Award"',
            "--label-4": '"Deadline"',
            "--label-5": '"Status"',
            "--label-6": '"Actions"',
          }}
        >
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            <tr>
              <th className="bg-[#F8FAFC] px-5 py-3.5">Scholarship & Country</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Degree Level</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Award</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Deadline</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Status</th>
              <th className="bg-[#F8FAFC] px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
            {visible.map((scholarship) => {
              const status = getScholarshipStatus(scholarship);
              const badgeStyles =
                status === "Active"
                  ? "bg-emerald-50 text-[#10B981] border-emerald-200"
                  : status === "Expired" || status === "Rejected"
                  ? "bg-red-50 text-[#EF4444] border-red-200"
                  : status === "Pending"
                  ? "bg-blue-50 text-[#2563EB] border-blue-200"
                  : "bg-slate-100 text-[#64748B] border-slate-200";

              return (
                <tr
                  key={scholarship.id}
                  className="transition-colors hover:bg-[#F8FAFC]"
                >
                  <th scope="row" className="px-5 py-3.5">
                    <p className="font-semibold text-[#0F172A] line-clamp-1">
                      {scholarship.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                      <span>
                        {scholarship.provider ||
                          scholarship.organizer?.organizationName ||
                          "Provider"}
                      </span>
                      {scholarship.country && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
                            <AdminIcon name="globe" className="h-3 w-3 text-[#2563EB]" />
                            {scholarship.country}
                          </span>
                        </>
                      )}
                      <span>·</span>
                      <span>{scholarship.applicationCount || 0} apps</span>
                    </p>
                  </th>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-[#64748B]">
                    {DEGREE_LABELS[scholarship.degreeLevel] || scholarship.degreeLevel || "—"}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-sm font-medium text-[#0F172A]">
                    {formatAmount(scholarship.fundingAmount, scholarship.currency)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs sm:text-sm text-[#64748B]">
                    {formatDate(scholarship.deadline)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={status === "Pending" || status === "Expired"}
                      onClick={() => onToggle(scholarship)}
                      title={
                        status === "Pending"
                          ? "Review in Publication Requests"
                          : status === "Expired"
                          ? "Update deadline to reactivate"
                          : scholarship.isActive
                          ? "Click to deactivate"
                          : "Click to activate"
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${badgeStyles} ${
                        status !== "Pending" && status !== "Expired"
                          ? "cursor-pointer hover:opacity-80"
                          : "cursor-default"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {status}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(scholarship)}
                        title="View scholarship details"
                        aria-label={`View ${scholarship.title}`}
                        className="rounded-lg p-2 text-[#64748B] hover:bg-blue-50 hover:text-[#2563EB] transition cursor-pointer"
                      >
                        <AdminIcon name="eye" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(scholarship)}
                        title="Edit scholarship"
                        aria-label={`Edit ${scholarship.title}`}
                        className="rounded-lg p-2 text-[#64748B] hover:bg-blue-50 hover:text-[#2563EB] transition cursor-pointer"
                      >
                        <AdminIcon name="edit" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(scholarship)}
                        title="Delete scholarship"
                        aria-label={`Delete ${scholarship.title}`}
                        className="rounded-lg p-2 text-[#64748B] hover:bg-red-50 hover:text-[#EF4444] transition cursor-pointer"
                      >
                        <AdminIcon name="trash" className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    No scholarships match your filters
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Try adjusting the search query, degree level, or status filter.
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-3 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 transition cursor-pointer"
                    >
                      Clear all filters
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 px-5 py-3.5 text-xs sm:text-sm text-[#64748B]">
        <span>
          Showing {filtered.length ? (activePage - 1) * pageSize + 1 : 0}–
          {Math.min(activePage * pageSize, filtered.length)} of {filtered.length} scholarships
        </span>
        {pageCount > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activePage <= 1}
              onClick={() => setPage(activePage - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
            >
              <AdminIcon name="chevronLeft" className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A]">
              {activePage} / {pageCount}
            </span>
            <button
              type="button"
              disabled={activePage >= pageCount}
              onClick={() => setPage(activePage + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
            >
              Next
              <AdminIcon name="chevronRight" className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
