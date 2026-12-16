import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

/* ============================================================
   Helpers
   ============================================================ */

const DEGREE_LABELS = {
  DIPLOMA: "Diploma",
  BACHELOR: "Bachelor's",
  MASTER: "Master's",
  PHD: "PhD",
};

const STATUS = {
  PENDING: { label: "Pending", className: "badge-pending" },
  UNDER_REVIEW: { label: "Under review", className: "badge-under-review" },
  ACCEPTED: { label: "Accepted", className: "badge-accepted" },
  REJECTED: { label: "Rejected", className: "badge-rejected" },
  WITHDRAWN: { label: "Withdrawn", className: "badge-withdrawn" },
};

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function daysLeft(deadline) {
  return Math.ceil((new Date(deadline) - new Date()) / 86400000);
}

function deadlineLabel(deadline) {
  const days = daysLeft(deadline);

  if (days < 0) return { text: "Closed", className: "bg-slate-200 text-slate-600" };
  if (days === 0) return { text: "Due today", className: "bg-red-100 text-red-700" };
  if (days <= 7) {
    return { text: `${days} day${days === 1 ? "" : "s"} left`, className: "bg-red-100 text-red-700" };
  }
  if (days <= 30) return { text: `${days} days left`, className: "bg-accent-100 text-accent-600" };

  return { text: `${days} days left`, className: "bg-slate-100 text-slate-600" };
}

function formatFunding(scholarship) {
  if (!scholarship.fundingAmount) return "Not specified";

  return `${scholarship.fundingAmount.toLocaleString()} ${scholarship.currency || ""}`.trim();
}

function readError(err, fallback) {
  if (!err.response) return "Cannot reach the server. Check that the backend is running.";

  return err.response.data?.message || fallback;
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

/* Compare the student's profile with what the scholarship asks for */
function checkRequirements(scholarship, profile) {
  const need = {
    degree: scholarship.degreeLevel,
    field: scholarship.fieldOfStudy,
    gpa: scholarship.minimumGPA,
    country: scholarship.country,
  };

  const fieldA = normalize(need.field);
  const fieldB = normalize(profile?.major);

  return [
    {
      key: "degree",
      label: "Degree level",
      need: need.degree ? DEGREE_LABELS[need.degree] || need.degree : "Any degree level",
      have: profile?.degreeLevel ? DEGREE_LABELS[profile.degreeLevel] || profile.degreeLevel : "Not set",
      state: !need.degree
        ? "open"
        : !profile?.degreeLevel
          ? "unknown"
          : need.degree === profile.degreeLevel
            ? "met"
            : "unmet",
    },
    {
      key: "field",
      label: "Field of study",
      need: need.field || "Any field",
      have: profile?.major || "Not set",
      state: !need.field
        ? "open"
        : !fieldB
          ? "unknown"
          : fieldA.includes(fieldB) || fieldB.includes(fieldA)
            ? "met"
            : "unmet",
    },
    {
      key: "gpa",
      label: "Minimum GPA",
      need: need.gpa !== null && need.gpa !== undefined ? `At least ${need.gpa}` : "No minimum",
      have: profile?.gpa !== null && profile?.gpa !== undefined ? String(profile.gpa) : "Not set",
      state:
        need.gpa === null || need.gpa === undefined
          ? "open"
          : profile?.gpa === null || profile?.gpa === undefined
            ? "unknown"
            : Number(profile.gpa) >= Number(need.gpa)
              ? "met"
              : "unmet",
    },
    {
      key: "country",
      label: "Country",
      need: need.country || "Open to all countries",
      have: profile?.country || "Not set",
      state: !need.country
        ? "open"
        : !profile?.country
          ? "unknown"
          : normalize(need.country) === normalize(profile.country)
            ? "met"
            : "unmet",
    },
  ];
}

function icsText(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

// Creates a calendar file with the deadline as an all-day event
function downloadDeadlineIcs(scholarship) {
  const pad = (number) => String(number).padStart(2, "0");
  const formatDay = (date) => `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;

  const deadline = new Date(scholarship.deadline);
  const start = new Date(deadline.getFullYear(), deadline.getMonth(), deadline.getDate());
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ScholarMatch//Deadlines//EN",
    "BEGIN:VEVENT",
    `UID:scholarship-${scholarship.id}-deadline@scholarmatch`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${formatDay(start)}`,
    `DTEND;VALUE=DATE:${formatDay(end)}`,
    `SUMMARY:${icsText(`Deadline: ${scholarship.title}`)}`,
    `DESCRIPTION:${icsText(`Application deadline for ${scholarship.title} by ${scholarship.provider}.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");

  link.href = url;
  link.download = `scholarship-${scholarship.id}-deadline.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/* ============================================================
   Small components
   ============================================================ */

function Icon({ path, className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

const ICON = {
  close: "M6 18L18 6M6 6l12 12",
  check: "M5 13l4 4L19 7",
  minus: "M5 12h14",
  alert: "M12 9v4m0 4h.01",
  bookmark: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z",
  calendar:
    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  link: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1",
  external: "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
  left: "M15 19l-7-7 7-7",
  lock: "M16 11V8a4 4 0 10-8 0v3m-2 0h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z",
};

const REQUIREMENT_STATES = {
  met: { label: "You meet this", chip: "bg-emerald-100 text-emerald-700", path: ICON.check },
  open: { label: "No restriction", chip: "bg-slate-100 text-slate-500", path: ICON.minus },
  unmet: { label: "Not met", chip: "bg-red-100 text-red-700", path: ICON.close },
  unknown: { label: "Add to profile", chip: "bg-accent-100 text-accent-600", path: ICON.alert },
};

function Fact({ label, value, highlight }) {
  return (
    <div className={`rounded-2xl p-4 ${highlight ? "bg-brand-50" : "bg-slate-50"}`}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 font-display text-lg font-bold ${highlight ? "text-brand-700" : "text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading scholarship">
      <div className="skeleton h-52" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="skeleton h-28" />
          <div className="skeleton h-64" />
        </div>
        <div className="skeleton h-80" />
      </div>
    </div>
  );
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      className={`animate-pop fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-2xl border p-4 text-sm shadow-lift ${
        toast.type === "error"
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-slate-200 bg-white text-slate-700"
      }`}
    >
      <p className="flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="cursor-pointer text-slate-400 hover:text-slate-600"
      >
        <Icon path={ICON.close} className="h-4 w-4" />
      </button>
    </div>
  );
}

/* Quick apply window */
function ApplyModal({ scholarship, onClose, onSubmit }) {
  const [letter, setLetter] = useState("");
  const [busy, setBusy] = useState(false);
  const textareaRef = useRef(null);

  const deadline = deadlineLabel(scholarship.deadline);
  const closed = daysLeft(scholarship.deadline) < 0 || !scholarship.isActive;

  useEffect(() => {
    textareaRef.current?.focus();

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
    // onClose only hides the window, so the first one is always fine
  }, []);

  async function submit(event) {
    event.preventDefault();

    if (busy || closed) return;

    setBusy(true);

    const ok = await onSubmit(letter.trim());

    if (ok) {
      onClose();
    } else {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-title"
        className="animate-pop max-h-full w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-lift sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-widest text-brand-600 uppercase">Apply</p>
            <h2 id="apply-title" className="mt-1 text-2xl font-extrabold">
              {scholarship.title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{scholarship.provider}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <Icon path={ICON.close} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Funding</p>
            <p className="mt-0.5 font-semibold text-slate-900">{formatFunding(scholarship)}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Deadline</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 font-semibold text-slate-900">
              <span className={`badge ${deadline.className}`}>{deadline.text}</span>
            </p>
          </div>
        </div>

        {closed && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            This scholarship is not accepting applications.
          </p>
        )}

        <form onSubmit={submit} className="mt-6">
          <label htmlFor="apply-letter" className="label">
            Cover letter <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="apply-letter"
            ref={textareaRef}
            value={letter}
            onChange={(event) => setLetter(event.target.value)}
            rows={6}
            maxLength={3000}
            disabled={closed}
            placeholder="Tell the provider why you deserve this scholarship..."
            className="input"
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
            <span>You can edit it later from your dashboard until the deadline.</span>
            <span>{letter.length} / 3000</span>
          </div>

          <div className="mt-6 flex gap-3">
            <button type="button" onClick={onClose} disabled={busy} className="btn-secondary px-6 py-3">
              Cancel
            </button>
            <button type="submit" disabled={busy || closed} className="btn-primary flex-1 py-3">
              {busy ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Submitting...
                </>
              ) : (
                "Submit application"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================
   Page
   ============================================================ */

function ScholarshipDetails() {
  const { id } = useParams();
  const { user, isAuthenticated, isStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // The scholarship itself. "key" shows which request the result belongs to.
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, scholarship: null, error: "" });
  const requestKey = `${id}:${reloadKey}`;
  const loading = result.key !== requestKey;
  const { scholarship, error } = result;

  // Student-only data
  const [studentData, setStudentData] = useState({ saved: [], applications: [], profile: null, ready: false });
  const [studentReload, setStudentReload] = useState(0);

  const [allScholarships, setAllScholarships] = useState([]);
  const [applyOpen, setApplyOpen] = useState(false);
  const [savingBusy, setSavingBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  /* ---------- Load the scholarship ---------- */

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await api.get(`/scholarships/${id}`);

        if (!cancelled) {
          setResult({ key: requestKey, scholarship: response.data.scholarship, error: "" });
        }
      } catch (err) {
        if (!cancelled) {
          setResult({
            key: requestKey,
            scholarship: null,
            error: readError(err, "Unable to load this scholarship."),
          });
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id, requestKey]);

  // Back to the top (and a good tab title) when opening another scholarship
  useEffect(() => {
    window.scrollTo?.(0, 0);
    setImageFailed(false);
    setCopied(false);
  }, [id]);

  useEffect(() => {
    if (!scholarship) return undefined;

    const previous = document.title;

    document.title = `${scholarship.title} | ScholarMatch`;

    return () => {
      document.title = previous;
    };
  }, [scholarship]);

  /* ---------- Student data and similar scholarships ---------- */

  useEffect(() => {
    if (!isStudent) return undefined;

    let cancelled = false;

    async function loadStudentData() {
      const [savedResult, applicationsResult, profileResult] = await Promise.allSettled([
        api.get("/saved-scholarships"),
        api.get("/applications"),
        api.get("/profile"),
      ]);

      if (cancelled) return;

      setStudentData({
        saved: savedResult.status === "fulfilled" ? savedResult.value.data.savedScholarships || [] : [],
        applications:
          applicationsResult.status === "fulfilled" ? applicationsResult.value.data.applications || [] : [],
        profile: profileResult.status === "fulfilled" ? profileResult.value.data.profile || null : null,
        ready: true,
      });
    }

    loadStudentData();

    return () => {
      cancelled = true;
    };
  }, [isStudent, studentReload]);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/scholarships")
      .then((response) => {
        if (!cancelled) setAllScholarships(response.data.scholarships || []);
      })
      .catch(() => {
        // The "similar" list is optional, so a failure is simply ignored
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Toast ---------- */

  function showToast(message, type = "info") {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /* ---------- Actions ---------- */

  // Visitors who are not logged in are sent to log in, then brought back here
  function sendToLogin() {
    navigate("/login", { state: { from: location } });
  }

  const studentReady = !isStudent || studentData.ready;

  async function toggleSaved() {
    if (!isAuthenticated) return sendToLogin();
    if (!isStudent || savingBusy) return undefined;

    const wasSaved = studentData.saved.some((item) => item.scholarship?.id === scholarship.id);

    setSavingBusy(true);

    // Show the change right away, undo it if the server says no
    setStudentData((current) => ({
      ...current,
      saved: wasSaved
        ? current.saved.filter((item) => item.scholarship?.id !== scholarship.id)
        : [{ scholarship }, ...current.saved],
    }));

    try {
      if (wasSaved) {
        await api.delete(`/saved-scholarships/${scholarship.id}`);
        showToast("Removed from your saved scholarships.");
      } else {
        await api.post("/saved-scholarships", { scholarshipId: scholarship.id });
        showToast("Saved. You will find it on your dashboard.");
      }
    } catch (err) {
      if (!wasSaved && err.response?.status === 409) {
        // Already saved on another device: that is fine
      } else {
        setStudentData((current) => ({
          ...current,
          saved: wasSaved
            ? [{ scholarship }, ...current.saved]
            : current.saved.filter((item) => item.scholarship?.id !== scholarship.id),
        }));
        showToast(readError(err, "Could not update your saved scholarships."), "error");
      }
    } finally {
      setSavingBusy(false);
    }

    return undefined;
  }

  function openApply() {
    if (!isAuthenticated) return sendToLogin();
    if (isStudent && !profileReadyToApply) {
      showToast("Complete your academic profile and verify your CV and transcript before applying.", "error");
      navigate("/student/academic");
      return;
    }

    setApplyOpen(true);

    return undefined;
  }

  async function submitApplication(coverLetter) {
    try {
      const response = await api.post("/applications", {
        scholarshipId: scholarship.id,
        coverLetter: coverLetter || undefined,
      });
      const created = response.data.application;

      setStudentData((current) => ({
        ...current,
        applications: [{ ...created, scholarship: created.scholarship || scholarship }, ...current.applications],
      }));
      showToast("Application submitted. Good luck!");

      return true;
    } catch (err) {
      if (err.response?.status === 409) {
        // Already applied (maybe on another device): reload and close the window
        showToast("You have already applied for this scholarship.", "error");
        setStudentReload((key) => key + 1);

        return true;
      }

      showToast(readError(err, "Could not submit your application."), "error");

      return false;
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast("Could not copy the link. Copy it from the address bar.", "error");
    }
  }

  function addToCalendar() {
    try {
      downloadDeadlineIcs(scholarship);
    } catch {
      showToast("Could not create the calendar file.", "error");
    }
  }

  /* ---------- Loading and error screens ---------- */

  if (loading) {
    return (
      <main className="container-page py-8">
        <LoadingSkeleton />
      </main>
    );
  }

  if (error || !scholarship) {
    return (
      <main className="container-page py-16">
        <div role="alert" className="card mx-auto max-w-lg text-center">
          <h1 className="text-2xl font-bold">We could not open this scholarship</h1>
          <p className="mt-2 text-slate-600">{error || "Scholarship not found."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-primary">
              Try again
            </button>
            <Link to="/scholarships" className="btn-secondary">
              Back to scholarships
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Derived values ---------- */

  const deadline = deadlineLabel(scholarship.deadline);
  const isOpen = scholarship.isActive && daysLeft(scholarship.deadline) >= 0;

  const application = studentData.applications.find((item) => item.scholarship?.id === scholarship.id);
  const applicationStatus = application ? STATUS[application.status] || STATUS.PENDING : null;
  const isSaved = studentData.saved.some((item) => item.scholarship?.id === scholarship.id);
  const profileReadyToApply = Number(studentData.profile?.profileCompletion || 0) === 100;

  const requirements = checkRequirements(scholarship, studentData.profile);
  const counts = {
    met: requirements.filter((row) => row.state === "met").length,
    open: requirements.filter((row) => row.state === "open").length,
    unmet: requirements.filter((row) => row.state === "unmet").length,
    unknown: requirements.filter((row) => row.state === "unknown").length,
  };
  const passed = counts.met + counts.open;

  let summary = { text: "You meet all the requirements.", className: "text-emerald-700" };

  if (counts.unmet > 0) {
    summary = {
      text: `You may not meet ${counts.unmet} requirement${counts.unmet === 1 ? "" : "s"}. Read the eligibility notes carefully.`,
      className: "text-red-700",
    };
  } else if (counts.unknown > 0) {
    summary = {
      text: `Complete your profile to check ${counts.unknown} more requirement${counts.unknown === 1 ? "" : "s"}.`,
      className: "text-accent-600",
    };
  }

  // Open scholarships that share the degree, field or country
  const similar = allScholarships
    .filter((other) => other.id !== scholarship.id && daysLeft(other.deadline) >= 0)
    .map((other) => ({
      other,
      score:
        (other.degreeLevel && other.degreeLevel === scholarship.degreeLevel ? 2 : 0) +
        (other.fieldOfStudy && normalize(other.fieldOfStudy) === normalize(scholarship.fieldOfStudy) ? 2 : 0) +
        (other.country && normalize(other.country) === normalize(scholarship.country) ? 1 : 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || new Date(a.other.deadline) - new Date(b.other.deadline))
    .slice(0, 3)
    .map((item) => item.other);

  return (
    <main className="container-page py-8">
      <div className="space-y-6">
        {/* ---------- Hero ---------- */}
        <section className="reveal relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-600 to-violet-600 p-8 text-white shadow-lift sm:p-10">
          <div className="animate-float pointer-events-none absolute -top-16 -right-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div
            className="animate-float pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-accent-400/20 blur-3xl"
            style={{ animationDelay: "2s" }}
          />

          <div className="relative">
            <Link
              to="/scholarships"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-100 transition hover:text-white"
            >
              <Icon path={ICON.left} className="h-4 w-4" />
              Back to scholarships
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                {scholarship.provider}
              </span>
              {isOpen ? (
                <span className="rounded-full bg-emerald-400/90 px-3 py-1 text-xs font-bold text-emerald-950">
                  Open for applications
                </span>
              ) : (
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                  {scholarship.isActive ? "Closed" : "Not accepting applications"}
                </span>
              )}
            </div>

            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold text-white sm:text-5xl">{scholarship.title}</h1>

            <div className="mt-5 flex flex-wrap gap-2 text-sm text-brand-100">
              {scholarship.country && <span className="rounded-full bg-white/10 px-3 py-1">{scholarship.country}</span>}
              {scholarship.degreeLevel && (
                <span className="rounded-full bg-white/10 px-3 py-1">
                  {DEGREE_LABELS[scholarship.degreeLevel] || scholarship.degreeLevel}
                </span>
              )}
              {scholarship.fieldOfStudy && (
                <span className="rounded-full bg-white/10 px-3 py-1">{scholarship.fieldOfStudy}</span>
              )}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* ---------- Main column ---------- */}
          <div className="space-y-6 lg:col-span-2">
            {scholarship.imageURL && !imageFailed && (
              <img
                src={scholarship.imageURL}
                alt=""
                onError={() => setImageFailed(true)}
                className="reveal h-64 w-full rounded-3xl object-cover shadow-soft"
              />
            )}

            <section className="reveal card" style={{ "--delay": "60ms" }}>
              <h2 className="text-xl font-bold">At a glance</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                <Fact label="Funding" value={formatFunding(scholarship)} highlight />
                <Fact label="Deadline" value={formatDate(scholarship.deadline)} />
                <Fact
                  label="Minimum GPA"
                  value={scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined ? scholarship.minimumGPA : "None"}
                />
                <Fact label="Country" value={scholarship.country || "Any"} />
                <Fact
                  label="Degree level"
                  value={scholarship.degreeLevel ? DEGREE_LABELS[scholarship.degreeLevel] || scholarship.degreeLevel : "Any"}
                />
                <Fact label="Field of study" value={scholarship.fieldOfStudy || "Any"} />
              </div>
            </section>

            <section className="reveal card" style={{ "--delay": "120ms" }}>
              <h2 className="text-xl font-bold">About this scholarship</h2>
              <p className="mt-4 leading-7 whitespace-pre-line text-slate-600">{scholarship.description}</p>
            </section>

            <section className="reveal card" style={{ "--delay": "180ms" }}>
              <h2 className="text-xl font-bold">Eligibility</h2>
              <p className="mt-4 leading-7 whitespace-pre-line text-slate-600">
                {scholarship.eligibility || "The provider has not listed extra eligibility notes."}
              </p>
            </section>

            {/* About the Provider Section */}
            <section className="reveal card" style={{ "--delay": "210ms" }}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold text-lg shadow-soft shrink-0">
                  {(scholarship.organizer?.organizationName || scholarship.provider)?.charAt(0).toUpperCase() || "P"}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">
                      {scholarship.organizer?.organizationName || scholarship.provider}
                    </h2>
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      ✓ Verified Provider
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {scholarship.organizer?.country
                      ? `📍 ${scholarship.organizer.country}`
                      : scholarship.country
                      ? `📍 ${scholarship.country}`
                      : "Global Scholarship Provider"}
                  </p>
                </div>
              </div>

              {scholarship.organizer?.description ? (
                <p className="mt-4 leading-relaxed text-sm text-slate-600 whitespace-pre-line">
                  {scholarship.organizer.description}
                </p>
              ) : (
                <p className="mt-4 leading-relaxed text-sm text-slate-600">
                  {scholarship.provider} is a verified scholarship provider committed to empowering deserving students through educational aid and academic opportunities.
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
                <div className="flex flex-wrap items-center gap-4">
                  {scholarship.organizer?.website && (
                    <a
                      href={scholarship.organizer.website}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-brand-600 hover:underline flex items-center gap-1"
                    >
                      Official Website ↗
                    </a>
                  )}
                  {scholarship.organizer?.contactEmail && (
                    <span className="text-slate-500">
                      Contact:{" "}
                      <span className="font-medium text-slate-800">
                        {scholarship.organizer.contactEmail}
                      </span>
                    </span>
                  )}
                </div>

                <Link
                  to={`/scholarships?provider=${encodeURIComponent(
                    scholarship.organizer?.organizationName || scholarship.provider
                  )}`}
                  className="font-semibold text-brand-600 hover:underline"
                >
                  More by this provider →
                </Link>
              </div>
            </section>

            {/* How you match */}
            <section className="reveal card" style={{ "--delay": "240ms" }}>
              <h2 className="text-xl font-bold">How you match</h2>

              {!isAuthenticated ? (
                <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                      <Icon path={ICON.lock} />
                    </span>
                    <p className="text-sm text-slate-600">
                      Log in as a student to see how your profile matches each requirement.
                    </p>
                  </div>
                  <button type="button" onClick={sendToLogin} className="btn-primary shrink-0">
                    Log in
                  </button>
                </div>
              ) : !isStudent ? (
                <p className="mt-4 text-sm text-slate-500">The requirement check is available to student accounts.</p>
              ) : !studentReady ? (
                <div className="skeleton mt-5 h-40" />
              ) : (
                <>
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-sm">
                      <span className={`font-semibold ${summary.className}`}>{summary.text}</span>
                      <span className="shrink-0 font-semibold text-slate-900">
                        {passed}/{requirements.length}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-700"
                        style={{ width: `${(passed / requirements.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  <ul className="mt-5 divide-y divide-slate-100">
                    {requirements.map((row) => {
                      const state = REQUIREMENT_STATES[row.state];

                      return (
                        <li key={row.key} className="flex items-center gap-4 py-3.5">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${state.chip}`}>
                            <Icon path={state.path} className="h-4 w-4" />
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-900">{row.label}</p>
                            <p className="truncate text-sm text-slate-500">
                              Needs: {row.need} · You: {row.have}
                            </p>
                          </div>

                          {row.state === "unknown" ? (
                            <Link to="/student/profile" className={`badge shrink-0 ${state.chip}`}>
                              {state.label}
                            </Link>
                          ) : (
                            <span className={`badge shrink-0 ${state.chip}`}>{state.label}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </section>

            {/* Similar */}
            {similar.length > 0 && (
              <section className="reveal" style={{ "--delay": "300ms" }}>
                <h2 className="mb-4 text-xl font-bold">Similar scholarships</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {similar.map((other) => {
                    const otherDeadline = deadlineLabel(other.deadline);

                    return (
                      <Link
                        key={other.id}
                        to={`/scholarships/${other.id}`}
                        className="card-hover flex flex-col p-5"
                      >
                        <span className="truncate text-xs font-semibold text-brand-600">{other.provider}</span>
                        <span className="mt-1 line-clamp-2 font-display font-bold text-slate-900">{other.title}</span>
                        <span className="mt-2 text-sm text-slate-500">{formatFunding(other)}</span>
                        <span className={`badge mt-3 w-fit ${otherDeadline.className}`}>{otherDeadline.text}</span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* ---------- Sidebar ---------- */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <section className="reveal card" style={{ "--delay": "100ms" }}>
              <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase">Application deadline</p>
              <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {formatDate(scholarship.deadline)}
              </p>
              <span className={`badge mt-2 ${deadline.className}`}>{deadline.text}</span>

              <div className="mt-6 space-y-3">
                {/* Apply */}
                {application ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-sm font-semibold text-emerald-800">You have applied</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className={applicationStatus.className}>{applicationStatus.label}</span>
                      <Link to="/student/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
                        Track on dashboard
                      </Link>
                    </div>
                  </div>
                ) : !isOpen ? (
                  <button type="button" disabled className="btn-primary w-full py-3">
                    {scholarship.isActive ? "Applications closed" : "Not accepting applications"}
                  </button>
                ) : !isAuthenticated ? (
                  <>
                    <button type="button" onClick={sendToLogin} className="btn-primary w-full py-3 text-base">
                      Log in to apply
                    </button>
                    <p className="text-center text-xs text-slate-500">
                      New here?{" "}
                      <Link to="/register" className="font-semibold text-brand-600 hover:underline">
                        Create a free account
                      </Link>
                    </p>
                  </>
                ) : isStudent ? (
                  <button
                    type="button"
                    onClick={openApply}
                    disabled={!studentReady || !profileReadyToApply}
                    className="btn-primary w-full py-3 text-base"
                    title={profileReadyToApply ? "Apply for this scholarship" : "Complete your profile and verify documents before applying"}
                  >
                    {profileReadyToApply ? "Apply now" : "Complete profile to apply"}
                  </button>
                ) : (
                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                    Applications are for student accounts. You are signed in as {user?.name}.
                  </p>
                )}

                {/* Save */}
                {(isStudent || !isAuthenticated) && (
                  <button
                    type="button"
                    onClick={toggleSaved}
                    disabled={savingBusy || !studentReady}
                    aria-pressed={isSaved}
                    className={`btn w-full border py-3 ${
                      isSaved
                        ? "border-accent-400 bg-accent-100 text-accent-600"
                        : "border-slate-200 bg-white text-slate-700 hover:border-accent-400 hover:text-accent-600"
                    }`}
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill={isSaved ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d={ICON.bookmark} />
                    </svg>
                    {isSaved ? "Saved" : "Save scholarship"}
                  </button>
                )}

                {scholarship.applicationURL && (
                  <a
                    href={scholarship.applicationURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary w-full py-3"
                  >
                    Official website
                    <Icon path={ICON.external} className="h-4 w-4" />
                  </a>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={addToCalendar}
                  className="btn-ghost flex-col gap-1 py-3 text-xs"
                >
                  <Icon path={ICON.calendar} />
                  Add to calendar
                </button>
                <button type="button" onClick={copyLink} className="btn-ghost flex-col gap-1 py-3 text-xs">
                  <Icon path={copied ? ICON.check : ICON.link} />
                  {copied ? "Link copied" : "Copy link"}
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {applyOpen && (
        <ApplyModal scholarship={scholarship} onClose={() => setApplyOpen(false)} onSubmit={submitApplication} />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </main>
  );
}

export default ScholarshipDetails;
