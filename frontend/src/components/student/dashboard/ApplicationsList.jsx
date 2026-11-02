import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "./Icon";
import ApplicationItem from "./ApplicationItem";
import {
  FILTERS,
  ICON,
  downloadApplicationsCsv,
} from "./constants";

export default function ApplicationsList({
  applications,
  filter,
  onSelectFilter,
  expandedId,
  onToggleExpand,
  onWithdraw,
  onSaveLetter,
  applicationsRef,
}) {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("recent"); // "recent" | "deadline" | "funding"
  const [showAll, setShowAll] = useState(false);

  const COLLAPSED_LIMIT = 5;

  const counts = useMemo(() => {
    return Object.fromEntries(
      FILTERS.map((f) => [f.key, applications.filter(f.match).length])
    );
  }, [applications]);

  const activeFilter = FILTERS.find((f) => f.key === filter) || FILTERS[0];
  const query = search.trim().toLowerCase();

  const filteredApplications = useMemo(() => {
    let result = applications.filter(activeFilter.match);

    if (query) {
      result = result.filter((app) => {
        const title = app.scholarship?.title?.toLowerCase() || "";
        const provider = app.scholarship?.provider?.toLowerCase() || "";
        const country = app.scholarship?.country?.toLowerCase() || "";
        return title.includes(query) || provider.includes(query) || country.includes(query);
      });
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortOrder === "deadline") {
        return (
          new Date(a.scholarship?.deadline || 0) -
          new Date(b.scholarship?.deadline || 0)
        );
      }
      if (sortOrder === "funding") {
        return (
          (b.scholarship?.fundingAmount || 0) - (a.scholarship?.fundingAmount || 0)
        );
      }
      // default: most recent application first
      return new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0);
    });

    return result;
  }, [applications, activeFilter, query, sortOrder]);

  const displayedApplications = showAll
    ? filteredApplications
    : filteredApplications.slice(0, COLLAPSED_LIMIT);

  function handleExport() {
    downloadApplicationsCsv(filteredApplications);
  }

  return (
    <section
      ref={applicationsRef}
      className="reveal card scroll-mt-24"
      style={{ "--delay": "140ms" }}
      aria-label="Applications List"
    >
      {/* Section Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Icon path={ICON.document} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">Your Applications</h2>
            <p className="text-xs text-slate-500">
              Track status, deadlines, and edit cover letters
            </p>
          </div>
        </div>

        {applications.length > 0 && (
          <button
            type="button"
            onClick={handleExport}
            disabled={filteredApplications.length === 0}
            className="btn-secondary px-3.5 py-1.5 text-xs font-semibold"
            title="Download CSV file of applications"
          >
            <Icon path={ICON.download} className="h-4 w-4 text-slate-500" />
            Export CSV ({filteredApplications.length})
          </button>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon path={ICON.document} className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-base font-bold text-slate-800">
            No applications submitted yet
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500 sm:text-sm">
            Once you apply to a scholarship, its status updates, cover letter, and deadline tracker will appear here.
          </p>
          <Link to="/scholarships" className="btn-primary mt-6">
            Find Scholarships to Apply
          </Link>
        </div>
      ) : (
        <>
          {/* Controls: Filter Tabs, Search & Sort */}
          <div className="space-y-3 border-b border-slate-200/70 pb-4">
            {/* Tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Filter Applications">
              {FILTERS.map((item) => {
                const selected = filter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      onSelectFilter(item.key);
                      setShowAll(false);
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                      selected
                        ? "bg-brand-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        selected ? "bg-white/20 text-white" : "bg-white text-slate-600"
                      }`}
                    >
                      {counts[item.key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search and Sort row */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <Icon path={ICON.search} className="h-4 w-4" />
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowAll(true);
                  }}
                  placeholder="Search by title, organization, or country..."
                  aria-label="Search applications"
                  className="input py-2 pl-9 text-xs sm:text-sm"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Sort:</span>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:border-brand-500 focus:outline-none"
                >
                  <option value="recent">Recently Applied</option>
                  <option value="deadline">Soonest Deadline</option>
                  <option value="funding">Highest Funding</option>
                </select>
              </div>
            </div>
          </div>

          {/* List or Empty Filter Result */}
          {filteredApplications.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
              <p className="font-semibold text-sm text-slate-700">No applications match your filter</p>
              <p className="mt-1 text-xs text-slate-400">
                Try clearing your search query or switching to the "All" tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectFilter("ALL");
                  setSearch("");
                }}
                className="btn-secondary mt-4 px-4 py-1.5 text-xs"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {displayedApplications.map((app) => (
                <ApplicationItem
                  key={app.id}
                  application={app}
                  expanded={expandedId === app.id}
                  onToggle={() => onToggleExpand(app.id)}
                  onWithdraw={onWithdraw}
                  onSaveLetter={onSaveLetter}
                />
              ))}
            </ul>
          )}

          {/* Show More / Fewer */}
          {filteredApplications.length > COLLAPSED_LIMIT && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="mt-4 w-full cursor-pointer rounded-2xl border border-dashed border-slate-300 py-2.5 text-center text-xs font-bold text-brand-600 transition hover:border-brand-400 hover:bg-brand-50"
            >
              {showAll
                ? "Show Fewer Applications"
                : `Show All ${filteredApplications.length} Applications`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
