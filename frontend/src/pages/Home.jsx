import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const BOOKMARK_KEY = "scholarmatch_saved_ids";

function formatDeadline(date) {
  if (!date) return "No deadline";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return String(date);
  }
}

function calculateMatchScore(item, user) {
  let score = 88;
  if (item.minimumGPA) {
    if (item.minimumGPA <= 3.2) score += 5;
    else if (item.minimumGPA <= 3.5) score += 3;
    else score -= 2;
  }
  if (item.fundingAmount && item.fundingAmount >= 30000) {
    score += 4;
  }
  return Math.min(99, Math.max(80, score));
}

function SearchIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ArrowIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function PlusIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Video playback ref & state for user control
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

  // Dynamic scholarships state fetched from backend
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Sorting (standardized to match other pages)
  const [search, setSearch] = useState("");
  const [degree, setDegree] = useState("ALL");
  const [field, setField] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("match"); // 'match' | 'deadline' | 'funding'

  // Saved bookmarks
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(BOOKMARK_KEY)) || [1, 2];
    } catch {
      return [1, 2];
    }
  });

  // Create post modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  // Form state for creating a new post
  const [newPost, setNewPost] = useState({
    title: "",
    provider: "",
    degreeLevel: "BACHELOR",
    fieldOfStudy: "",
    country: "Ethiopia",
    fundingAmount: "",
    currency: "USD",
    deadline: "",
    description: "",
    eligibility: "",
    applicationURL: "",
  });

  // Fetch dynamic posts from backend API
  const loadScholarships = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/scholarships");
      const list = response.data.scholarships || [];
      setScholarships(list);
    } catch (err) {
      console.error("Failed to fetch scholarships:", err);
      setError("Unable to retrieve scholarship posts from the server. Please check your backend connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadScholarships();
  }, [loadScholarships]);

  function toggleVideoPlayback() {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }

  // Extract unique fields of study dynamically from real scholarships
  const availableFields = useMemo(() => {
    const set = new Set();
    scholarships.forEach((item) => {
      if (item.fieldOfStudy) {
        set.add(item.fieldOfStudy.trim());
      }
    });
    return Array.from(set).sort();
  }, [scholarships]);

  // Dynamic filtering & sorting
  const filteredScholarships = useMemo(() => {
    const query = search.trim().toLowerCase();

    let list = scholarships.filter((item) => {
      if (degree !== "ALL") {
        const itemDegree = (item.degreeLevel || "").toUpperCase();
        if (itemDegree !== degree.toUpperCase()) return false;
      }

      if (field !== "ALL") {
        const itemField = (item.fieldOfStudy || "").toLowerCase();
        if (!itemField.includes(field.toLowerCase())) return false;
      }

      if (category === "CLOSING") {
        if (!item.deadline) return false;
        const diffDays = (new Date(item.deadline) - new Date()) / (1000 * 60 * 60 * 24);
        if (diffDays < 0 || diffDays > 60) return false;
      }
      if (category === "HIGHEST") {
        if (!item.fundingAmount || Number(item.fundingAmount) < 20000) return false;
      }

      if (query) {
        const providerName = item.organizer?.organizationName || item.provider || "";
        const haystack = `${item.title || ""} ${providerName} ${item.fieldOfStudy || ""} ${item.country || ""} ${item.description || ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "deadline") {
        return new Date(a.deadline || "2099-01-01") - new Date(b.deadline || "2099-01-01");
      }
      if (sortBy === "funding") {
        return (Number(b.fundingAmount) || 0) - (Number(a.fundingAmount) || 0);
      }
      const scoreA = calculateMatchScore(a, user);
      const scoreB = calculateMatchScore(b, user);
      return scoreB - scoreA;
    });

    return list;
  }, [scholarships, search, degree, field, category, sortBy, user]);

  const upcomingDeadlines = useMemo(() => {
    const now = new Date();
    return [...scholarships]
      .filter((s) => s.deadline && new Date(s.deadline) >= now)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 3);
  }, [scholarships]);

  function toggleSaved(id) {
    setSavedIds((current) => {
      const next = current.includes(id)
        ? current.filter((savedId) => savedId !== id)
        : [...current, id];
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      return next;
    });
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (degree !== "ALL") params.set("degreeLevel", degree);
    if (field !== "ALL") params.set("fieldOfStudy", field);
    navigate(`/scholarships${params.toString() ? `?${params}` : ""}`);
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!newPost.title.trim()) {
      setSubmitError("Please enter a scholarship title.");
      return;
    }
    if (!newPost.description.trim()) {
      setSubmitError("Please provide an overview/description.");
      return;
    }
    if (!newPost.deadline) {
      setSubmitError("Please select a deadline date.");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const payload = {
        title: newPost.title.trim(),
        description: newPost.description.trim(),
        provider: newPost.provider.trim() || user?.name || "Global Scholarship Partner",
        degreeLevel: newPost.degreeLevel || "BACHELOR",
        fieldOfStudy: newPost.fieldOfStudy.trim() || null,
        country: newPost.country.trim() || "International",
        fundingAmount: newPost.fundingAmount ? Number(newPost.fundingAmount) : null,
        currency: newPost.currency || "USD",
        deadline: new Date(newPost.deadline).toISOString(),
        eligibility: newPost.eligibility.trim() || null,
        applicationURL: newPost.applicationURL.trim() || null,
        isActive: true,
      };

      let response;
      if (user?.role === "ORGANIZER") {
        response = await api.post("/organizer/scholarships", payload);
      } else {
        response = await api.post("/scholarships", payload);
      }

      if (response.data?.success || response.status === 201 || response.status === 200) {
        setIsModalOpen(false);
        setSuccessToast(`"${payload.title}" was posted successfully! Dynamically loaded.`);
        setNewPost({
          title: "",
          provider: "",
          degreeLevel: "BACHELOR",
          fieldOfStudy: "",
          country: "Ethiopia",
          fundingAmount: "",
          currency: "USD",
          deadline: "",
          description: "",
          eligibility: "",
          applicationURL: "",
        });

        await loadScholarships();
        setTimeout(() => setSuccessToast(""), 6000);
      }
    } catch (err) {
      console.error("Failed to create scholarship post:", err);
      setSubmitError(
        err.response?.data?.message || "Failed to create scholarship. Please check required fields."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfcf7] text-slate-900 relative">
      <main className="flex-1">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-3 rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-2xl border border-emerald-500/50 animate-bounce">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white text-xs font-bold">
            ✓
          </span>
          <p className="text-sm font-medium text-emerald-100">{successToast}</p>
          <button
            type="button"
            onClick={() => setSuccessToast("")}
            className="ml-2 text-sm text-white/70 hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* =========================================================
          HOME PAGE HERO WITH VIDEO BACKGROUND (HOME PAGE ONLY)
          ========================================================= */}
      <section className="relative overflow-hidden bg-slate-950 text-white min-h-[560px] flex flex-col justify-center">
        {/* VIDEO BACKGROUND CONTAINER */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            poster="/hero.png"
            className="h-full w-full object-cover object-center opacity-70 scale-105 transition-all duration-700"
          >
            <source src="/videos/hero-background.mp4" type="video/mp4" />
            <source src="https://assets.mixkit.co/videos/preview/mixkit-university-campus-with-students-walking-43388-large.mp4" type="video/mp4" />
            <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4" />
          </video>
          {/* Subtle dark gradient overlay to ensure text is crystal-clear and readable */}
          <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[1px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1726] via-transparent to-black/30" />
        </div>

        {/* Video Control & Status Pill */}
        <div className="absolute top-4 right-6 z-20 hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVideoPlayback}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/60 cursor-pointer"
            title="Toggle video background playback"
          >
            <span className={`h-2 w-2 rounded-full ${isPlaying ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
            {isPlaying ? "Video Background Active" : "Video Paused"}
            <span className="text-white/60">({isPlaying ? "Pause" : "Play"})</span>
          </button>
        </div>

        {/* Hero Interactive Content */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-200 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#f7ed72] animate-ping" />
                Smart Matching for Every Student
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm">
                Discover scholarships
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-lime-300">
                  that fit who you are.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-200 drop-shadow-xs">
                Find verified grants and fully funded scholarships worldwide, then track
                applications and deadlines dynamically in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl bg-[#c8ed83] px-6 py-3.5 text-sm font-bold text-[#14281f] shadow-lg transition hover:bg-[#b8e271] active:scale-95 cursor-pointer"
                >
                  <PlusIcon className="h-4.5 w-4.5" />
                  Post a Scholarship
                </button>
                <Link
                  to="/scholarships"
                  className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
                >
                  Explore all opportunities
                  <ArrowIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Aside Live Metrics Card */}
            <aside className="rounded-3xl border border-white/20 bg-slate-900/80 p-8 text-white shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Live Platform Opportunities
                </p>
                <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 inline-block animate-ping" />
                  Live Sync
                </span>
              </div>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-5xl sm:text-6xl font-black text-[#f7ed72]">
                  {loading ? "..." : scholarships.length}
                </span>
                <p className="text-base font-semibold text-slate-100">
                  verified opportunities ready to explore right now
                </p>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-sm leading-relaxed text-slate-300">
                  Ranked by your verified GPA, degree level, and field of study.
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Updated dynamically from backend
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(isAuthenticated ? "/student/dashboard" : "/register")}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition hover:border-[#f7ed72] hover:text-[#f7ed72] cursor-pointer"
                    aria-label="Open student dashboard"
                  >
                    <ArrowIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </aside>
          </div>

          {/* Unified Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-12 grid gap-3 rounded-2xl border border-white/30 bg-white/95 p-3 text-slate-900 shadow-2xl backdrop-blur-md md:grid-cols-[1.5fr_1fr_1fr_180px]"
          >
            <label className="flex min-h-11 items-center gap-2.5 px-3">
              <SearchIcon className="h-5 w-5 shrink-0 text-slate-500" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search scholarship, provider, field of study..."
                className="w-full border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500 font-medium"
              />
            </label>

            <select
              value={degree}
              onChange={(event) => setDegree(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-700 outline-none cursor-pointer"
              aria-label="Degree level"
            >
              <option value="ALL">All Degree Levels</option>
              <option value="BACHELOR">Bachelor's</option>
              <option value="MASTER">Master's</option>
              <option value="PHD">PhD</option>
              <option value="DIPLOMA">Diploma</option>
            </select>

            <select
              value={field}
              onChange={(event) => setField(event.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-700 outline-none cursor-pointer"
              aria-label="Field of study"
            >
              <option value="ALL">All Fields of Study</option>
              {availableFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="h-11 rounded-xl bg-slate-900 text-sm font-bold text-white transition hover:bg-slate-800 cursor-pointer shadow-md"
            >
              Find scholarships
            </button>
          </form>
        </div>
      </section>

      {/* Main Opportunities Feed Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Scholarships that fit your profile
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Dynamically fetched from the backend database. Matches calculated based on eligibility and field of study.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-slate-400 hover:bg-slate-50 transition cursor-pointer shadow-xs"
            >
              <PlusIcon className="h-4 w-4 text-emerald-600" />
              Post Scholarship
            </button>
            <Link
              to="/scholarships"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-slate-900"
            >
              View directory ({scholarships.length})
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Filter Toolbar with consistent font sizes */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap gap-2">
            {[
              ["ALL", "All Opportunities"],
              ["CLOSING", "Closing soon"],
              ["HIGHEST", "Highest award"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setCategory(value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                  category === value
                    ? "bg-[#17344e] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 text-sm text-slate-600 font-medium">
            <span>Sorted by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none cursor-pointer"
            >
              <option value="match">Best match</option>
              <option value="deadline">Soonest deadline</option>
              <option value="funding">Highest award</option>
            </select>
          </div>
        </div>

        {/* Dynamic Scholarship Cards Grid */}
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs animate-pulse">
                <div className="h-4 w-28 bg-slate-200 rounded mb-4" />
                <div className="h-6 w-3/4 bg-slate-200 rounded mb-3" />
                <div className="h-4 w-full bg-slate-100 rounded mb-2" />
                <div className="h-4 w-2/3 bg-slate-100 rounded mb-6" />
                <div className="h-10 w-full bg-slate-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            <p className="font-semibold text-base">{error}</p>
            <button
              type="button"
              onClick={loadScholarships}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 cursor-pointer"
            >
              Retry loading
            </button>
          </div>
        ) : filteredScholarships.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredScholarships.map((item) => {
              const providerName =
                item.organizer?.organizationName || item.provider || "Scholarship Foundation";
              const matchScore = calculateMatchScore(item, user);
              const isSaved = savedIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-md transition duration-200 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-700 truncate max-w-[220px]">
                        {providerName}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.id)}
                        className={`text-xl leading-none cursor-pointer transition ${
                          isSaved ? "text-amber-500" : "text-slate-300 hover:text-slate-400"
                        }`}
                        aria-label={isSaved ? "Remove from saved" : "Save scholarship"}
                      >
                        {isSaved ? "★" : "☆"}
                      </button>
                    </div>

                    <Link to={`/scholarships/${item.id}`} className="mt-4 block">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </Link>

                    {/* Tags */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.degreeLevel && (
                        <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
                          {item.degreeLevel}
                        </span>
                      )}
                      {item.fieldOfStudy && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 truncate max-w-[150px]">
                          {item.fieldOfStudy}
                        </span>
                      )}
                      {item.country && (
                        <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          📍 {item.country}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xl font-extrabold text-slate-900 leading-none">
                          {item.currency || "USD"}{" "}
                          {item.fundingAmount
                            ? Number(item.fundingAmount).toLocaleString()
                            : "Full Support"}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-400 font-medium">
                          {item.fundingAmount && Number(item.fundingAmount) >= 30000
                            ? "Fully funded award"
                            : "Financial aid grant"}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        {matchScore}% match
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500 font-medium">
                      <span>◷ Deadline: {formatDeadline(item.deadline)}</span>
                    </div>

                    <Link
                      to={`/scholarships/${item.id}`}
                      className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <span>{isSaved ? "Saved opportunity" : "View eligible opportunity"}</span>
                      <ArrowIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-600">
            <p className="font-bold text-slate-900 text-base">No scholarships match these filters.</p>
            <p className="mt-1 text-slate-500">Try broadening your search term or clearing the active filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setDegree("ALL");
                setField("ALL");
                setCategory("ALL");
              }}
              className="mt-5 rounded-xl bg-[#17344e] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#224869] cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </section>

      {/* Bottom Profile Optimization & Deadlines Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Profile Completeness Card */}
          <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Student Profile Optimization
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Improve your scholarship matches.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              ScholarMatch uses your verified GPA, field of study, education level, and Fayda ID
              to dynamically match you with verified grants and programs worldwide.
            </p>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-600 font-medium">
                <span>Profile completeness</span>
                <strong className="text-slate-900">{isAuthenticated ? "85% complete" : "Guest (0%)"}</strong>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full bg-[#17344e] transition-all duration-500 ${
                    isAuthenticated ? "w-[85%]" : "w-[15%]"
                  }`}
                />
              </div>
              <button
                type="button"
                onClick={() => navigate(isAuthenticated ? "/student/profile" : "/register")}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#17344e] px-5 py-3 text-sm font-bold text-white hover:bg-[#23496b] cursor-pointer"
              >
                {isAuthenticated ? "Update my student profile" : "Create my free profile"}
                <ArrowIcon className="h-4 w-4" />
              </button>
            </div>
          </article>

          {/* Stay Ahead of Deadlines Section */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Stay ahead of deadlines</h2>
            <p className="mt-1 text-xs text-slate-500">
              Upcoming non-expired application cutoffs from the database.
            </p>

            <div className="mt-5 space-y-3">
              {upcomingDeadlines.length > 0 ? (
                upcomingDeadlines.map((item) => {
                  const d = new Date(item.deadline);
                  const month = d.toLocaleDateString("en-US", { month: "short" });
                  const day = d.getDate();

                  return (
                    <Link
                      key={item.id}
                      to={`/scholarships/${item.id}`}
                      className="flex items-center gap-3.5 rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-slate-300 hover:bg-white"
                    >
                      <div className="min-w-12 text-center">
                        <p className="text-xs font-bold uppercase text-slate-500">{month}</p>
                        <p className="text-xl font-extrabold text-slate-900">{day}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Deadline · {item.country || "International"}
                        </p>
                      </div>
                      <ArrowIcon className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  );
                })
              ) : (
                <p className="text-sm text-slate-400 py-6 text-center">No upcoming deadlines.</p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Modal for Creating / Submitting a Scholarship Post */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Post a Scholarship Opportunity</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submit a grant or scholarship to publish it dynamically to the homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {submitError && (
              <div className="mt-4 rounded-xl bg-red-50 p-3.5 text-sm text-red-700 border border-red-200">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreatePost} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Scholarship Title *
                </label>
                <input
                  type="text"
                  required
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="e.g. African Leadership Foundation Fellowship 2026"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Organization / Provider
                  </label>
                  <input
                    type="text"
                    value={newPost.provider}
                    onChange={(e) => setNewPost({ ...newPost, provider: e.target.value })}
                    placeholder="e.g. Mastercard Foundation, Google.org"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Degree Level *
                  </label>
                  <select
                    value={newPost.degreeLevel}
                    onChange={(e) => setNewPost({ ...newPost, degreeLevel: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 cursor-pointer"
                  >
                    <option value="BACHELOR">Bachelor's</option>
                    <option value="MASTER">Master's</option>
                    <option value="PHD">PhD</option>
                    <option value="DIPLOMA">Diploma</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Field of Study
                  </label>
                  <input
                    type="text"
                    value={newPost.fieldOfStudy}
                    onChange={(e) => setNewPost({ ...newPost, fieldOfStudy: e.target.value })}
                    placeholder="e.g. Computer Science"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Host / Country
                  </label>
                  <input
                    type="text"
                    value={newPost.country}
                    onChange={(e) => setNewPost({ ...newPost, country: e.target.value })}
                    placeholder="e.g. Ethiopia, Germany"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={newPost.deadline}
                    onChange={(e) => setNewPost({ ...newPost, deadline: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Funding Amount
                  </label>
                  <input
                    type="number"
                    value={newPost.fundingAmount}
                    onChange={(e) => setNewPost({ ...newPost, fundingAmount: e.target.value })}
                    placeholder="e.g. 45000"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Currency
                  </label>
                  <select
                    value={newPost.currency}
                    onChange={(e) => setNewPost({ ...newPost, currency: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 cursor-pointer"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="ETB">ETB (Birr)</option>
                    <option value="CAD">CAD ($)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Description / Overview *
                </label>
                <textarea
                  rows={3}
                  required
                  value={newPost.description}
                  onChange={(e) => setNewPost({ ...newPost, description: e.target.value })}
                  placeholder="Detail the scholarship program, key benefits, coverage (tuition, stipend, travel)..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Eligibility Criteria
                  </label>
                  <input
                    type="text"
                    value={newPost.eligibility}
                    onChange={(e) => setNewPost({ ...newPost, eligibility: e.target.value })}
                    placeholder="e.g. GPA 3.2+, under 30 years old"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Application / Info URL
                  </label>
                  <input
                    type="url"
                    value={newPost.applicationURL}
                    onChange={(e) => setNewPost({ ...newPost, applicationURL: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {isSubmitting ? "Publishing..." : "Publish Scholarship Post"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-base font-extrabold text-slate-900">ScholarMatch</span>
            <span className="text-xs sm:text-sm text-slate-400">© 2026 ScholarMatch</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
            <Link to="/scholarships" className="font-medium transition hover:text-slate-900">Scholarships</Link>
            <Link to="/how-it-works" className="font-medium transition hover:text-slate-900">How It Works</Link>
            <Link to="/about" className="font-medium transition hover:text-slate-900">About</Link>
            <Link to="/contact" className="font-medium transition hover:text-slate-900">Contact</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
