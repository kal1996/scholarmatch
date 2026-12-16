/* ============================================================
   Constants & Utilities for Scholarship Provider Features
   ============================================================ */

export const DEGREE_OPTIONS = [
  { value: "DIPLOMA", label: "Diploma", desc: "Technical or vocational qualifications" },
  { value: "BACHELOR", label: "Bachelor's", desc: "Undergraduate degree programs" },
  { value: "MASTER", label: "Master's", desc: "Postgraduate master's degree" },
  { value: "PHD", label: "PhD", desc: "Doctoral research degree" },
];

export const DEGREE_LABELS = {
  DIPLOMA: "Diploma",
  BACHELOR: "Bachelor's",
  MASTER: "Master's",
  PHD: "PhD",
};

export const APPLICATION_STATUSES = {
  PENDING: {
    label: "Pending Review",
    badgeClass: "badge-pending",
    bgClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    badgeClass: "badge-under-review",
    bgClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
  },
  SHORTLISTED: {
    label: "Shortlisted",
    badgeClass: "badge-shortlisted",
    bgClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClass: "bg-indigo-500",
  },
  ACCEPTED: {
    label: "Accepted / Awarded",
    badgeClass: "badge-accepted",
    bgClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
  },
  REJECTED: {
    label: "Declined",
    badgeClass: "badge-rejected",
    bgClass: "bg-red-50 text-red-700 border-red-200",
    dotClass: "bg-red-500",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    badgeClass: "badge-withdrawn",
    bgClass: "bg-slate-100 text-slate-600 border-slate-200",
    dotClass: "bg-slate-400",
  },
};

export const CURRENCY_OPTIONS = [
  { code: "USD", symbol: "$", label: "USD - US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR - Euro" },
  { code: "GBP", symbol: "£", label: "GBP - British Pound" },
  { code: "CAD", symbol: "$", label: "CAD - Canadian Dollar" },
  { code: "AUD", symbol: "$", label: "AUD - Australian Dollar" },
  { code: "CHF", symbol: "Fr", label: "CHF - Swiss Franc" },
  { code: "JPY", symbol: "¥", label: "JPY - Japanese Yen" },
  { code: "CNY", symbol: "¥", label: "CNY - Chinese Yuan" },
  { code: "INR", symbol: "₹", label: "INR - Indian Rupee" },
  { code: "NGN", symbol: "₦", label: "NGN - Nigerian Naira" },
  { code: "KES", symbol: "KSh", label: "KES - Kenyan Shilling" },
  { code: "ETB", symbol: "Br", label: "ETB - Ethiopian Birr" },
  { code: "ZAR", symbol: "R", label: "ZAR - South African Rand" },
];

export const FIELD_SUGGESTIONS = [
  "Computer Science",
  "Software Engineering",
  "Data Science & AI",
  "Information Technology",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Biomedical Engineering",
  "Civil Engineering",
  "Medicine & Surgery",
  "Nursing & Public Health",
  "Pharmacy",
  "Business Administration",
  "Finance & Economics",
  "Law & Legal Studies",
  "Education & Teaching",
  "Environmental Science",
  "Renewable Energy",
  "Agriculture & Food Security",
  "Psychology",
  "Social Sciences",
  "Mathematics & Statistics",
  "Arts & Humanities",
];

// Complete, alphabetically sorted list of all internationally recognized sovereign countries
export const ALL_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia",
  "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium",
  "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria",
  "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad",
  "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "DR Congo", "Ecuador", "Egypt", "El Salvador",
  "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon",
  "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos",
  "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar",
  "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico",
  "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia",
  "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia",
  "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru",
  "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis",
  "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia",
  "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan",
  "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste",
  "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine",
  "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City",
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe",
];

// For backward compatibility
export const COUNTRIES = ALL_COUNTRIES;

// Scholarship eligibility can either be Global / Any Country or a specific country
export const SCHOLARSHIP_ELIGIBLE_COUNTRIES = [
  "Global (Any Country)",
  ...ALL_COUNTRIES,
];

export const PROVIDER_SIDEBAR_MENU = [
  {
    id: "overview",
    label: "Overview",
    icon: "dashboard",
    description: "KPIs, alerts & recent applicant activity",
    route: "/provider/dashboard",
  },
  {
    id: "scholarships",
    label: "My Scholarships",
    icon: "cap",
    description: "Manage, publish & duplicate listings",
    route: "/provider/scholarships",
  },
  {
    id: "post",
    label: "Post New Scholarship",
    icon: "cap",
    description: "Create a scholarship after Admin verification",
  },
  {
    id: "applications",
    label: "Applications Desk",
    icon: "document",
    description: "Review candidates, transcripts & decisions",
    route: "/provider/applications",
  },
  {
    id: "analytics",
    label: "Analytics & Reports",
    icon: "chart",
    description: "Funding distribution, degree mix & reach",
    route: "/provider/analytics",
  },
  {
    id: "profile",
    label: "Organization Profile & Verification Docs",
    icon: "building",
    description: "Public brand presence & mission statement",
    route: "/provider/profile",
  },
  {
    id: "settings",
    label: "Portal Settings",
    icon: "cog",
    description: "Notification preferences & security",
    route: "/provider/settings",
  },
];

export const PROVIDER_TAB_ROUTES = {
  overview: "/provider/dashboard",
  scholarships: "/provider/scholarships",
  applications: "/provider/applications",
  analytics: "/provider/analytics",
  profile: "/provider/profile",
  settings: "/provider/settings",
};

export const PROVIDER_ROUTE_PATH_TO_TAB = {
  "/provider": "overview",
  "/provider/dashboard": "overview",
  "/provider/scholarships": "scholarships",
  "/provider/applications": "applications",
  "/provider/analytics": "analytics",
  "/provider/profile": "profile",
  "/provider/settings": "settings",
};

export function formatDate(dateString) {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
}

export function daysLeft(deadline) {
  if (!deadline) return 0;
  const ms = new Date(deadline).getTime() - new Date().getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function formatFunding(amount, currency = "USD") {
  if (!amount && amount !== 0) return "Not specified";
  const num = Number(amount);
  if (isNaN(num)) return "Not specified";
  return `${currency || "USD"} ${num.toLocaleString()}`;
}

export function readApiError(err, fallback = "An unexpected error occurred.") {
  if (!err.response) {
    return "Cannot reach the server. Make sure the backend server is running.";
  }
  const message = err.response.data?.message;
  if (!message) return fallback;
  try {
    const parsed = JSON.parse(message);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => item.message).join(". ");
    }
  } catch {
    // normal string
  }
  return message;
}
