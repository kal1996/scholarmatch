/* ============================================================
   Constants & Helper Utilities for Student Dashboard
   ============================================================ */

export const STUDENT_SIDEBAR_MENU = [
  { id: "overview", label: "Dashboard Overview", icon: "dashboard", description: "Display an overview of student activities" },
  { id: "recommendations", label: "Recommended Scholarships", icon: "sparkles", description: "Display personalized scholarship matches" },
  { id: "find-scholarships", label: "Browse Scholarships", icon: "search", description: "Explore and filter all available scholarships" },
  { id: "saved", label: "Saved / Bookmarks", icon: "bookmark", description: "Track saved scholarships and upcoming deadlines" },
  { id: "applications", label: "My Applications", icon: "paper", description: "Track submitted applications" },
  { id: "profile", label: "My Profile", icon: "user", description: "View and update personal information" },
  { id: "academic", label: "Academic Information", icon: "academic", description: "Manage grades, GPA and education level" },
  { id: "history", label: "Application History", icon: "history", description: "View previous applications and outcomes" },
  { id: "notifications", label: "Notifications", icon: "bell", description: "Receive scholarship updates and reminders" },
  { id: "documents", label: "Documents", icon: "folder", description: "Upload and manage required documents" },
  { id: "settings", label: "Settings", icon: "cog", description: "Change password and account settings" },
];

export const APPLICATION_STATUS_CONFIG = {
  DRAFT: {
    label: "Draft",
    meaning: "Application not submitted",
    badgeClass: "badge-draft",
    dotClass: "bg-slate-400",
    color: "#64748b",
  },
  SUBMITTED: {
    label: "Submitted",
    meaning: "Application sent",
    badgeClass: "badge-pending",
    dotClass: "bg-amber-500",
    color: "#f59e0b",
  },
  PENDING: {
    label: "Submitted",
    meaning: "Application sent",
    badgeClass: "badge-pending",
    dotClass: "bg-amber-500",
    color: "#f59e0b",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    meaning: "Application being evaluated",
    badgeClass: "badge-under-review",
    dotClass: "bg-sky-500",
    color: "#0ea5e9",
  },
  SHORTLISTED: {
    label: "Shortlisted",
    meaning: "Student selected for next stage",
    badgeClass: "badge-shortlisted",
    dotClass: "bg-purple-500",
    color: "#a855f7",
  },
  ACCEPTED: {
    label: "Accepted",
    meaning: "Scholarship awarded",
    badgeClass: "badge-accepted",
    dotClass: "bg-emerald-500",
    color: "#10b981",
  },
  REJECTED: {
    label: "Rejected",
    meaning: "Application unsuccessful",
    badgeClass: "badge-rejected",
    dotClass: "bg-red-500",
    color: "#ef4444",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    meaning: "Withdrawn by student",
    badgeClass: "badge-withdrawn",
    dotClass: "bg-slate-400",
    color: "#94a3b8",
  },
};

export const STATUS = {
  PENDING: { label: "Submitted", className: "badge-pending", color: "#f59e0b" },
  SUBMITTED: { label: "Submitted", className: "badge-pending", color: "#f59e0b" },
  UNDER_REVIEW: { label: "Under review", className: "badge-under-review", color: "#0ea5e9" },
  SHORTLISTED: { label: "Shortlisted", className: "badge-shortlisted", color: "#a855f7" },
  ACCEPTED: { label: "Accepted", className: "badge-accepted", color: "#10b981" },
  REJECTED: { label: "Rejected", className: "badge-rejected", color: "#ef4444" },
  WITHDRAWN: { label: "Withdrawn", className: "badge-withdrawn", color: "#94a3b8" },
  DRAFT: { label: "Draft", className: "badge-draft", color: "#64748b" },
};

export const STATUS_COLORS = {
  DRAFT: "#64748b",
  PENDING: "#f59e0b",
  SUBMITTED: "#f59e0b",
  UNDER_REVIEW: "#0ea5e9",
  SHORTLISTED: "#a855f7",
  ACCEPTED: "#10b981",
  REJECTED: "#ef4444",
  WITHDRAWN: "#94a3b8",
};

export const FILTERS = [
  { key: "ALL", label: "All", match: () => true },
  {
    key: "ACTIVE",
    label: "In Review / Pending",
    match: (app) => app.status === "PENDING" || app.status === "SUBMITTED" || app.status === "UNDER_REVIEW" || app.status === "SHORTLISTED",
  },
  { key: "ACCEPTED", label: "Accepted", match: (app) => app.status === "ACCEPTED" },
  { key: "REJECTED", label: "Rejected", match: (app) => app.status === "REJECTED" },
  { key: "WITHDRAWN", label: "Withdrawn", match: (app) => app.status === "WITHDRAWN" },
  { key: "DRAFT", label: "Draft", match: (app) => app.status === "DRAFT" },
];

export const STATUS_TO_FILTER = {
  DRAFT: "DRAFT",
  PENDING: "ACTIVE",
  SUBMITTED: "ACTIVE",
  UNDER_REVIEW: "ACTIVE",
  SHORTLISTED: "ACTIVE",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  WITHDRAWN: "WITHDRAWN",
};

export const PROFILE_FIELDS = [
  { key: "university", label: "University" },
  { key: "country", label: "Country" },
  { key: "major", label: "Major" },
  { key: "degreeLevel", label: "Degree level" },
  { key: "gpa", label: "GPA" },
  { key: "graduationYear", label: "Graduation year" },
  { key: "phone", label: "Phone" },
  { key: "language", label: "Language" },
  { key: "skills", label: "Skills" },
  { key: "interests", label: "Interests" },
];

export const MATCH_FIELDS = ["degreeLevel", "major", "gpa", "country"];

export const DEFAULT_DOCUMENTS = [
  {
    id: "transcript",
    type: "transcript",
    name: "Academic Transcripts",
    description: "Official transcript showing GPA and completed coursework",
    status: "ready",
    fileName: "Abebe_Bikila_Official_Transcript.pdf",
    fileSize: "2.4 MB",
    uploadedAt: "2026-02-15",
    url: "https://example.com/docs/transcript.pdf",
  },
  {
    id: "certificates",
    type: "certificates",
    name: "Certificates",
    description: "National examination certificates, diplomas or awards",
    status: "ready",
    fileName: "Ethiopian_Higher_Ed_Certificate.pdf",
    fileSize: "1.8 MB",
    uploadedAt: "2026-02-18",
    url: "https://example.com/docs/certificates.pdf",
  },
  {
    id: "recommendation",
    type: "recommendation",
    name: "Recommendation Letters",
    description: "Academic or professional letters from professors/supervisors",
    status: "in_progress",
    fileName: "Prof_Mekonnen_Letter_Draft.pdf",
    fileSize: "850 KB",
    uploadedAt: "2026-02-25",
    url: "https://example.com/docs/recommendation.pdf",
  },
  {
    id: "sop",
    type: "sop",
    name: "Personal Statement",
    description: "Statement of purpose detailing academic goals and motivation",
    status: "ready",
    fileName: "Statement_of_Purpose_2026.pdf",
    fileSize: "620 KB",
    uploadedAt: "2026-03-01",
    url: "https://example.com/docs/sop.pdf",
  },
  {
    id: "cv",
    type: "cv",
    name: "CV / Resume",
    description: "Curriculum Vitae highlighting academic achievements and projects",
    status: "ready",
    fileName: "Abebe_Software_Engineering_CV.pdf",
    fileSize: "1.1 MB",
    uploadedAt: "2026-03-05",
    url: "https://example.com/docs/resume.pdf",
  },
  {
    id: "other",
    type: "other",
    name: "Other Required Documents",
    description: "Language proficiency test (IELTS / TOEFL), ID or portfolio",
    status: "missing",
    fileName: "",
    fileSize: "",
    uploadedAt: "",
    url: "",
  },
];

export const EDUCATION_LEVELS = [
  { value: "DIPLOMA", label: "Diploma", desc: "Technical or vocational qualification" },
  { value: "BACHELOR", label: "Bachelor's Degree", desc: "Undergraduate academic degree" },
  { value: "MASTER", label: "Master's Degree", desc: "Postgraduate academic degree" },
  { value: "PHD", label: "PhD / Doctorate", desc: "Highest academic qualification" },
];

export const FUNDING_TYPES = [
  { value: "FULL", label: "Full Tuition & Living", desc: "100% tuition, monthly allowance & travel" },
  { value: "PARTIAL", label: "Partial Tuition", desc: "Covers percentage of tuition fees" },
  { value: "STIPEND", label: "Monthly Stipend", desc: "Living allowance support" },
  { value: "GRANT", label: "Research Grant", desc: "Project or thesis grant" },
];

export function isFilled(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function formatDate(value) {
  if (!value) return "N/A";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function daysLeft(deadline) {
  if (!deadline) return 0;
  return Math.ceil((new Date(deadline) - new Date()) / 86400000);
}

export function deadlineLabel(deadline) {
  const days = daysLeft(deadline);

  if (days < 0) return { text: "Closed", className: "bg-slate-100 text-slate-500 border border-slate-200" };
  if (days === 0) return { text: "Due today", className: "bg-red-50 text-red-700 border border-red-200 font-bold animate-pulse" };
  if (days <= 3) {
    return { text: `${days}d left (urgent)`, className: "bg-red-50 text-red-700 border border-red-200 font-bold" };
  }
  if (days <= 7) {
    return { text: `${days} days left`, className: "bg-amber-50 text-amber-700 border border-amber-200 font-medium" };
  }
  if (days <= 30) {
    return { text: `${days} days left`, className: "bg-brand-50 text-brand-700 border border-brand-200" };
  }

  return { text: `${days} days left`, className: "bg-slate-100 text-slate-600" };
}

export function formatFunding(scholarship) {
  if (!scholarship.fundingAmount) return "Full coverage / See details";
  return `${scholarship.currency || "$"}${Number(scholarship.fundingAmount).toLocaleString()}`;
}

export function timeAgo(timestamp) {
  if (!timestamp) return "";
  const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000);

  if (minutes < 1) return "just now";
  if (minutes === 1) return "1m ago";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function readError(err, fallback) {
  if (!err?.response) return "Cannot reach the server. Make sure the backend is running.";
  return err.response.data?.message || fallback;
}

export function dateKey(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function csvCell(value) {
  const text = String(value ?? "");
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadApplicationsCsv(applications) {
  const header = ["Scholarship", "Provider", "Country", "Degree", "Status", "Applied on", "Deadline", "Funding"];
  const rows = applications.map((app) => [
    app.scholarship?.title || "N/A",
    app.scholarship?.provider || "N/A",
    app.scholarship?.country || "Any",
    app.scholarship?.degreeLevel || "Any",
    (APPLICATION_STATUS_CONFIG[app.status] || APPLICATION_STATUS_CONFIG.PENDING).label,
    formatDate(app.appliedAt),
    formatDate(app.scholarship?.deadline),
    formatFunding(app.scholarship || {}),
  ]);

  const csv = "\uFEFF" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");

  link.href = url;
  link.download = `scholarmatch-applications-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const COUNTRIES = [
  "Ethiopia", "United States", "United Kingdom", "Germany", "Canada", "France", "Japan", "Australia",
  "China", "Netherlands", "Sweden", "Switzerland", "Kenya", "Rwanda", "South Africa", "Nigeria",
  "Ghana", "Egypt", "Uganda", "Tanzania", "India", "South Korea", "Singapore", "New Zealand", "Italy", "Spain"
];

export const COMMON_MAJORS = [
  "Computer Science", "Software Engineering", "Artificial Intelligence", "Information Technology",
  "Electrical Engineering", "Mechanical Engineering", "Civil Engineering", "Biomedical Engineering",
  "Medicine & Health Sciences", "Public Health", "Pharmacy", "Nursing", "Economics", "Business Administration",
  "Finance & Accounting", "Data Science", "Environmental Science", "Agriculture & Food Security",
  "International Relations", "Law", "Education", "Architecture", "Cybersecurity", "Mathematics & Statistics"
];

export const ICON = {
  document:
    "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  check: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  bookmark: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z",
  chevron: "M19 9l-7 7-7-7",
  close: "M6 18L18 6M6 6l12 12",
  refresh:
    "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  search: "M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z",
  calendar:
    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  download: "M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3",
  bolt: "M13 10V3L4 14h7v7l9-11h-7z",
  left: "M15 19l-7-7 7-7",
  right: "M9 5l7 7-7 7",
  fileText:
    "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  sparkles:
    "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
  folder:
    "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
  external:
    "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14",
  filter:
    "M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z",
  edit:
    "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
};
