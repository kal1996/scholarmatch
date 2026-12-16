import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import ScholarshipCard from "../components/ScholarshipCard";

export default function Scholarships() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  // Search and filter states initialized from URL params if present
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [providerFilter, setProviderFilter] = useState(searchParams.get("provider") || "ALL");
  const [degreeFilter, setDegreeFilter] = useState(searchParams.get("degreeLevel") || "ALL");
  const [countryFilter, setCountryFilter] = useState(searchParams.get("country") || "ALL");

  useEffect(() => {
    async function loadScholarships() {
      try {
        setLoading(true);
        const response = await api.get("/scholarships");
        setScholarships(response.data.scholarships || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Unable to load scholarships.");
      } finally {
        setLoading(false);
      }
    }

    loadScholarships();
  }, []);

  // Update query params when filters change
  useEffect(() => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (providerFilter !== "ALL") params.provider = providerFilter;
    if (degreeFilter !== "ALL") params.degreeLevel = degreeFilter;
    if (countryFilter !== "ALL") params.country = countryFilter;
    setSearchParams(params, { replace: true });
  }, [search, providerFilter, degreeFilter, countryFilter, setSearchParams]);

  // Extract unique providers for filter dropdown
  const uniqueProviders = useMemo(() => {
    const set = new Set();
    scholarships.forEach((s) => {
      const name = s.organizer?.organizationName || s.provider;
      if (name) set.add(name);
    });
    return Array.from(set).sort();
  }, [scholarships]);

  // Extract unique countries
  const uniqueCountries = useMemo(() => {
    const set = new Set();
    scholarships.forEach((s) => {
      if (s.country) set.add(s.country);
    });
    return Array.from(set).sort();
  }, [scholarships]);

  // Filtered list
  const filteredScholarships = useMemo(() => {
    return scholarships.filter((s) => {
      const pName = s.organizer?.organizationName || s.provider || "";

      if (providerFilter !== "ALL" && pName.toLowerCase() !== providerFilter.toLowerCase()) {
        return false;
      }
      if (degreeFilter !== "ALL" && s.degreeLevel !== degreeFilter) {
        return false;
      }
      if (countryFilter !== "ALL" && s.country?.toLowerCase() !== countryFilter.toLowerCase()) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const titleMatch = s.title?.toLowerCase().includes(q);
        const descMatch = s.description?.toLowerCase().includes(q);
        const provMatch = pName.toLowerCase().includes(q);
        const fieldMatch = s.fieldOfStudy?.toLowerCase().includes(q);
        const countryMatch = s.country?.toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !provMatch && !fieldMatch && !countryMatch) {
          return false;
        }
      }
      return true;
    });
  }, [scholarships, providerFilter, degreeFilter, countryFilter, search]);

  const hasActiveFilters =
    search.trim() !== "" ||
    providerFilter !== "ALL" ||
    degreeFilter !== "ALL" ||
    countryFilter !== "ALL";

  function clearAllFilters() {
    setSearch("");
    setProviderFilter("ALL");
    setDegreeFilter("ALL");
    setCountryFilter("ALL");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 py-16">
        <div className="container-page space-y-6">
          <div className="skeleton h-36 w-full rounded-3xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton h-64 rounded-3xl" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="rounded-2xl bg-red-50 p-6 text-center text-red-700 border border-red-200">
          {error}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f2744] text-white py-14 px-4 sm:px-6">
        <div className="container-page max-w-6xl mx-auto">
          <span className="chip bg-white/10 text-teal-300 border border-teal-300/20 text-xs font-bold uppercase tracking-wider">
            Explore Financial Aid & Fellowships
          </span>

          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight">
            Discover Global Scholarships
          </h1>

          <p className="mt-3 max-w-2xl text-slate-300 text-sm sm:text-base leading-relaxed">
            Find scholarships matching your degree level, field of study, and academic achievements from trusted international foundations and universities.
          </p>

          {/* Quick Search Bar */}
          <div className="mt-8 max-w-2xl relative group">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by scholarship title, provider, field of study..."
              aria-label="Search scholarships"
              className="w-full rounded-2xl bg-white text-slate-900 py-3.5 pl-11 pr-4 text-sm font-medium shadow-lift border-none transition duration-200 hover:shadow-xl focus:ring-2 focus:ring-blue-500"
            />
            <svg
              className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 transition-colors group-focus-within:text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="container-page max-w-6xl mx-auto -mt-6">
        <div className="card p-4 sm:p-5 bg-white border-slate-200 shadow-soft flex flex-wrap items-center justify-between gap-4 transition-shadow duration-200 hover:shadow-lg">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Provider Filter */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Provider / Organization
              </label>
              <select
                value={providerFilter}
                onChange={(e) => setProviderFilter(e.target.value)}
                className="input py-2 text-xs w-full sm:w-52 hover:border-blue-300 focus:border-blue-500 focus:ring-blue-500/20"
              >
                <option value="ALL">All Providers ({uniqueProviders.length})</option>
                {uniqueProviders.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Degree Filter */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Degree Level
              </label>
              <select
                value={degreeFilter}
                onChange={(e) => setDegreeFilter(e.target.value)}
                className="input py-2 text-xs w-full sm:w-36 hover:border-blue-300 focus:border-blue-500 focus:ring-blue-500/20"
              >
                <option value="ALL">All Degrees</option>
                <option value="DIPLOMA">Diploma</option>
                <option value="BACHELOR">Bachelor's</option>
                <option value="MASTER">Master's</option>
                <option value="PHD">PhD</option>
              </select>
            </div>

            {/* Country Filter */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Host / Eligible Country
              </label>
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="input py-2 text-xs w-full sm:w-40 hover:border-blue-300 focus:border-blue-500 focus:ring-blue-500/20"
              >
                <option value="ALL">Any Country</option>
                {uniqueCountries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filter summary & Reset */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600">
              Showing <span className="font-bold text-blue-700">{filteredScholarships.length}</span> of {scholarships.length}
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="btn-ghost text-xs text-blue-600 hover:text-blue-800 font-bold py-1.5 px-2"
              >
                Reset Filters ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Scholarships Grid */}
      <section className="container-page max-w-6xl mx-auto mt-8">
        {filteredScholarships.length === 0 ? (
          <div className="card p-12 text-center bg-white border-slate-200">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 transition-colors">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              No scholarships matched your filters
            </h2>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Try broadening your search term or clearing the provider and degree level filters.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="btn-primary mt-5 text-xs px-5 py-2.5 bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 active:bg-blue-800"
            >
              Show All Scholarships
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredScholarships.map((scholarship) => (
              <ScholarshipCard
                key={scholarship.id}
                scholarship={scholarship}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
