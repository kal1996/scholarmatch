import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../api";
import { getHomePathForRole, useAuth } from "../context/AuthContext";
import registerBackgroundImage from "../assets/register-background.png";
import { getProviderDomainStatus } from "../utils/providerVerification";

/* ============================================================
   Helpers and rules
   ============================================================ */

// The backend sends validation errors as a JSON text. Turn it into a sentence.
function readErrorMessage(err, fallback) {
  if (!err.response) {
    return "Cannot reach the server. Make sure the backend is running.";
  }

  const message = err.response.data?.message;

  if (!message) return fallback;

  try {
    const issues = JSON.parse(message);

    if (Array.isArray(issues)) {
      return issues.map((issue) => issue.message).join(". ");
    }
  } catch {
    // Not JSON: it is already a normal message
  }

  return message;
}

const NAME_REGEX = /^\p{L}[\p{L} '.-]+$/u;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const COMMON_DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];

const COMMON_PASSWORDS = [
  "password",
  "12345678",
  "123456789",
  "qwerty",
  "iloveyou",
  "admin123",
  "welcome1",
  "letmein",
  "abc12345",
];

// How different are two words? (used to spot typos like "gmial.com")
function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;

    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      previous = current;
    }
  }

  return row[b.length];
}

// "kal@gmial.com" -> "kal@gmail.com"
function suggestEmail(email) {
  const trimmed = email.trim();
  const at = trimmed.lastIndexOf("@");

  if (at < 1) return "";

  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1).toLowerCase();

  if (!domain || COMMON_DOMAINS.includes(domain)) return "";

  const best = COMMON_DOMAINS.map((candidate) => ({
    candidate,
    distance: editDistance(domain, candidate),
  })).sort((a, b) => a.distance - b.distance)[0];

  return best.distance <= 2 ? `${local}@${best.candidate}` : "";
}

// Words from the name and email that must not appear inside the password
function personalWords(form) {
  const nameParts = form.name.toLowerCase().split(/\s+/);
  const emailPart = form.email.toLowerCase().split("@")[0];

  return [...nameParts, emailPart].filter((word) => word.length >= 3);
}

const PASSWORD_RULES = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "One number", test: (value) => /\d/.test(value) },
  { label: "One special character", test: (value) => /[^A-Za-z0-9\s]/.test(value) },
  { label: "No spaces", test: (value) => !/\s/.test(value) },
  {
    label: "Not a common password",
    test: (value) => !COMMON_PASSWORDS.some((word) => value.toLowerCase().includes(word)),
  },
  {
    label: "Does not contain your name or email",
    test: (value, form) =>
      !personalWords(form).some((word) => value.toLowerCase().includes(word)),
  },
];

function getStrength(passed) {
  if (passed <= 3) return { label: "Weak", bar: "bg-red-500", text: "text-red-600" };
  if (passed <= 5) return { label: "Fair", bar: "bg-orange-500", text: "text-orange-600" };
  if (passed <= 7) return { label: "Good", bar: "bg-[#c58d62]", text: "text-[#9a6848]" };
  return { label: "Strong", bar: "bg-emerald-500", text: "text-emerald-600" };
}

// Random password using the browser's secure random generator
function generatePassword(length = 14) {
  const sets = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%^&*?-_",
  ];
  const all = sets.join("");

  function random(max) {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return values[0] % max;
  }

  const chars = sets.map((set) => set[random(set.length)]);

  while (chars.length < length) {
    chars.push(all[random(all.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

// Check every field. Returns an object like { name: "message", email: "message", faydaId: "message" }
function validate(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const cleanFayda = (form.faydaId || "").replace(/[\s-]/g, "");

  if (!name) {
    errors.name = "Please enter your name.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters.";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  } else if (!NAME_REGEX.test(name)) {
    errors.name = "Use only letters, spaces, apostrophes, dots or hyphens.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "That email address does not look right.";
  }

  if (form.role === "ORGANIZER") {
    if (!form.orgName.trim()) {
      errors.orgName = "Please enter your organization name.";
    } else if (form.orgName.trim().length < 2) {
      errors.orgName = "Organization name must be at least 2 characters.";
    }

    if (!form.officialEmail.trim()) {
      errors.officialEmail = "Please enter your official organization email.";
    } else if (!EMAIL_REGEX.test(form.officialEmail.trim())) {
      errors.officialEmail = "That official email address does not look right.";
    }

    if (!form.website.trim()) {
      errors.website = "Please enter your organization website.";
    }

    Object.assign(
      errors,
      getProviderDomainErrors(form.officialEmail, form.website)
    );
  }

  // Fayda National ID validation
  if (!cleanFayda) {
    errors.faydaId = "Please enter your Fayda ID (National ID).";
  } else if (!/^\d{12,16}$/.test(cleanFayda)) {
    errors.faydaId = "Fayda ID must be a valid 12-digit number (e.g. 1234 5678 9012).";
  }

  if (!form.password) {
    errors.password = "Please create a password.";
  } else if (!PASSWORD_RULES.every((rule) => rule.test(form.password, form))) {
    errors.password = "Your password does not meet all the requirements yet.";
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = "Please repeat your password.";
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!form.accepted) {
    errors.accepted = "Please confirm this to continue.";
  }

  return errors;
}

function getProviderDomainErrors(email, website) {
  const status = getProviderDomainStatus(email, website);
  if (status.state === "incomplete" || status.state === "matched") return {};
  if (status.state === "invalid-website") return { website: status.message };
  return { officialEmail: status.message };
}

// Field order, used to jump to the first problem when submitting
const FIELD_ORDER = [
  "name",
  "email",
  "orgName",
  "officialEmail",
  "website",
  "faydaId",
  "password",
  "confirmPassword",
  "accepted",
];

const ROLES = {
  STUDENT: {
    title: "Student",
    text: "Find and apply for scholarships",
    nameLabel: "Full name",
    icon: "M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z",
  },
  ORGANIZER: {
    title: "Scholarship provider",
    text: "Publish scholarships and review applicants",
    nameLabel: "Contact person name",
    icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  },
};

const ICONS = {
  user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  mail: "M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  lock: "M16 11V8a4 4 0 10-8 0v3m-2 0h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z",
  idCard: "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2",
};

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

function FieldError({ id, children }) {
  if (!children) return null;

  return (
    <p id={id} role="alert" className="animate-pop mt-1.5 text-xs font-medium text-red-600">
      {children}
    </p>
  );
}

/* ============================================================
   Page
   ============================================================ */

function Register() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: "STUDENT",
    name: "",
    email: "",
    orgName: "",
    officialEmail: "",
    website: "",
    faydaId: "",
    password: "",
    confirmPassword: "",
    accepted: false,
  });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Already logged in (or just registered): leave this page
  if (isAuthenticated) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const role = ROLES[form.role];
  const errors = validate(form);
  const passedRules = PASSWORD_RULES.filter((rule) => rule.test(form.password, form)).length;
  const strength = getStrength(passedRules);
  const emailSuggestion = EMAIL_REGEX.test(form.email.trim()) ? suggestEmail(form.email) : "";
  const providerDomainErrors = getProviderDomainErrors(form.officialEmail, form.website);
  const providerDomainsMatch =
    form.role === "ORGANIZER" &&
    EMAIL_REGEX.test(form.officialEmail.trim()) &&
    Boolean(form.website.trim()) &&
    Object.keys(providerDomainErrors).length === 0;

  // Show a field's error only after it was visited (or Create account was pressed)
  function fieldError(field) {
    return touched[field] ? errors[field] : "";
  }

  function markTouched(fields) {
    setTouched((current) => {
      const next = { ...current };
      fields.forEach((field) => {
        next[field] = true;
      });
      return next;
    });
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    if (name === "faydaId") {
      // Auto-format digits with spaces every 4 digits (e.g. 1234 5678 9012)
      const digits = value.replace(/\D/g, "").slice(0, 16);
      const formatted = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
      setForm({ ...form, faydaId: formatted });
      setError("");
      return;
    }

    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setError("");

    if (name === "email") setEmailTaken(false);
    if (name === "password") setCopied(false);
  }

  function handleBlur(event) {
    markTouched([event.target.name]);
  }

  function handleKeyEvent(event) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  function chooseRole(newRole) {
    setForm({ ...form, role: newRole });
  }

  function useSuggestion() {
    setForm({ ...form, email: emailSuggestion });
  }

  function fillGeneratedPassword() {
    const password = generatePassword();

    setForm({ ...form, password, confirmPassword: password });
    setShowPassword(true);
    setCopied(false);
    markTouched(["password", "confirmPassword"]);
  }

  async function copyPassword() {
    try {
      await navigator.clipboard.writeText(form.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    markTouched(FIELD_ORDER);

    // Jump to the first field with a problem
    const firstProblem = FIELD_ORDER.find((field) => errors[field]);

    if (firstProblem) {
      document.getElementById(firstProblem)?.focus();
      return;
    }

    setLoading(true);

    try {
      const endpoint =
        form.role === "ORGANIZER"
          ? "/auth/register-provider"
          : "/auth/register";

      const cleanFayda = form.faydaId.replace(/\s+/g, "");

      const response = await api.post(endpoint, {
        name: form.name.trim(),
        email: form.email.trim(),
        ...(form.role === "ORGANIZER"
          ? {
              orgName: form.orgName.trim(),
              officialEmail: form.officialEmail.trim(),
              website: form.website.trim(),
            }
          : {}),
        password: form.password,
        faydaId: cleanFayda,
      });

      const { token, user: newUser } = response.data;

      // When registered as a scholarship provider, route to login page first
      if (form.role === "ORGANIZER") {
        setLoading(false);
        navigate("/login", {
          state: {
            registeredEmail: form.email.trim(),
            message: "Scholarship Provider registered successfully! Please sign in with your email and password to access your dashboard.",
          },
          replace: true,
        });
        return;
      }

      // Students are logged in directly
      login(token, newUser);
    } catch (err) {
      if (err.response?.status === 409) {
        // Email already used: point at the email field
        setEmailTaken(true);
        document.getElementById("email")?.focus();
      } else {
        setError(readErrorMessage(err, "Registration failed. Please try again."));
      }

      setLoading(false);
    }
  }

  const nameError = fieldError("name");
  const emailError = emailTaken ? "" : fieldError("email");
  const orgNameError = fieldError("orgName");
  const officialEmailError =
    form.role === "ORGANIZER" && (touched.officialEmail || form.officialEmail)
      ? errors.officialEmail || ""
      : "";
  const websiteError =
    form.role === "ORGANIZER" && (touched.website || form.website)
      ? errors.website || ""
      : "";
  const faydaError = fieldError("faydaId");
  const passwordError = fieldError("password");
  const confirmError = fieldError("confirmPassword");
  const acceptedError = fieldError("accepted");

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
      <img
        src={registerBackgroundImage}
        alt="Graduation cap, books and flowers by a sunny window"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[#5a4436]/20 backdrop-blur-[1px]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#5a4436]/20 via-transparent to-[#f3d3ad]/10" />

      {/* Soft floating shapes */}
      <div className="animate-float pointer-events-none absolute -top-20 -left-16 h-72 w-72 rounded-full bg-[#d7b38f]/25 blur-3xl" />
      <div
        className="animate-float pointer-events-none absolute -right-16 -bottom-20 h-80 w-80 rounded-full bg-[#f1b79a]/20 blur-3xl"
        style={{ animationDelay: "2.5s" }}
      />

      <div className="reveal relative z-10 w-full max-w-xl">
        <div className="overflow-hidden rounded-3xl border border-white/70 bg-white shadow-lift">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#6f4e39] via-[#967052] to-[#c09a75] px-8 py-8 text-white">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Create your account
            </h1>
            <p className="mt-2 text-[#fff7ed]">
              Join ScholarMatch. It takes less than a minute.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-8">
            {error && (
              <div
                role="alert"
                className="animate-pop rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Account type */}
            <div>
              <span className="label">I am a</span>
              <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Account type">
                {Object.entries(ROLES).map(([key, item]) => {
                  const selected = form.role === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => chooseRole(key)}
                      aria-pressed={selected}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition duration-200 ${
                        selected
                          ? "border-[#a77b5a] bg-[#fdf4e8] shadow-soft"
                          : "border-slate-200 bg-white hover:border-[#d3b79a]"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          selected ? "bg-[#8b6247] text-white" : "bg-[#f7efe5] text-slate-500"
                        }`}
                      >
                        <Icon path={item.icon} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-slate-900">{item.title}</span>
                        <span className="mt-0.5 block text-xs leading-4 text-slate-500">
                          {item.text}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name and email */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  {role.nameLabel}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Icon path={ICONS.user} />
                  </span>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Your name"
                    aria-invalid={Boolean(nameError)}
                    aria-describedby={nameError ? "name-error" : undefined}
                    className={`input py-3 pl-11 ${nameError ? "border-red-400" : ""}`}
                  />
                </div>
                <FieldError id="name-error">{nameError}</FieldError>
              </div>

              <div>
                <label htmlFor="email" className="label">
                  Email address
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                    <Icon path={ICONS.mail} />
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(emailError || emailTaken)}
                    aria-describedby={emailError || emailTaken ? "email-error" : undefined}
                    className={`input py-3 pl-11 ${emailError || emailTaken ? "border-red-400" : ""}`}
                  />
                </div>

                <FieldError id="email-error">{emailError}</FieldError>

                {emailTaken && (
                  <p id="email-error" role="alert" className="animate-pop mt-1.5 text-xs font-medium text-red-600">
                    This email is already registered.{" "}
                    <Link to="/login" className="underline">
                      Sign in instead
                    </Link>
                  </p>
                )}

                {emailSuggestion && !emailError && !emailTaken && (
                  <p className="animate-pop mt-1.5 text-xs text-slate-600">
                    Did you mean{" "}
                    <button
                      type="button"
                      onClick={useSuggestion}
                      className="cursor-pointer font-semibold text-[#8b6247] underline"
                    >
                      {emailSuggestion}
                    </button>
                    ?
                  </p>
                )}
              </div>
            </div>

            {form.role === "ORGANIZER" && (
              <section className="space-y-4 rounded-2xl border border-[#eadfd2] bg-[#fffcf8] p-4 sm:p-5" aria-labelledby="provider-organization-details">
                <div>
                  <h2 id="provider-organization-details" className="text-sm font-bold text-slate-900">
                    Organization details
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Use an official organization email and a website on the same domain.
                  </p>
                </div>

                <div>
                  <label htmlFor="orgName" className="label">Organization name</label>
                  <input
                    id="orgName"
                    name="orgName"
                    type="text"
                    autoComplete="organization"
                    value={form.orgName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="University of Gondar"
                    aria-invalid={Boolean(orgNameError)}
                    aria-describedby={orgNameError ? "orgName-error" : undefined}
                    className={`input py-3 ${orgNameError ? "border-red-400" : ""}`}
                  />
                  <FieldError id="orgName-error">{orgNameError}</FieldError>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="officialEmail" className="label">Official organization email</label>
                    <input
                      id="officialEmail"
                      name="officialEmail"
                      type="email"
                      autoComplete="email"
                      value={form.officialEmail}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="admissions@uog.edu.et"
                      aria-invalid={Boolean(officialEmailError)}
                      aria-describedby={officialEmailError ? "officialEmail-error" : undefined}
                      className={`input py-3 ${officialEmailError ? "border-red-400" : ""}`}
                    />
                    <FieldError id="officialEmail-error">{officialEmailError}</FieldError>
                  </div>
                  <div>
                    <label htmlFor="website" className="label">Official organization website</label>
                    <input
                      id="website"
                      name="website"
                      type="url"
                      autoComplete="url"
                      value={form.website}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="https://www.uog.edu.et"
                      aria-invalid={Boolean(websiteError)}
                      aria-describedby={websiteError ? "website-error" : undefined}
                      className={`input py-3 ${websiteError ? "border-red-400" : ""}`}
                    />
                    <FieldError id="website-error">{websiteError}</FieldError>
                  </div>
                </div>

                {providerDomainsMatch && (
                  <p className="flex items-center gap-2 text-xs font-medium text-emerald-700" role="status">
                    <span aria-hidden="true">✓</span>
                    Official email domain matches the organization website.
                  </p>
                )}
              </section>
            )}

            {/* Fayda ID (National ID) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="faydaId" className="label mb-0">
                  Fayda ID (National ID)
                </label>
                <span className="text-[11px] font-medium text-slate-400">
                  12-digit Ethiopian National ID
                </span>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                  <Icon path={ICONS.idCard} />
                </span>
                <input
                  id="faydaId"
                  name="faydaId"
                  type="text"
                  autoComplete="off"
                  value={form.faydaId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="1234 5678 9012"
                  maxLength={19}
                  aria-invalid={Boolean(faydaError)}
                  aria-describedby={faydaError ? "fayda-error" : undefined}
                  className={`input py-3 pl-11 ${faydaError ? "border-red-400" : ""}`}
                />
              </div>
              <FieldError id="fayda-error">{faydaError}</FieldError>
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="label mb-0">
                  Password
                </label>
                <button
                  type="button"
                  onClick={fillGeneratedPassword}
                  className="cursor-pointer text-xs font-semibold text-[#8b6247] transition hover:text-[#68472f] hover:underline"
                >
                  Suggest a strong password
                </button>
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                  <Icon path={ICONS.lock} />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  onBlur={(event) => {
                    handleBlur(event);
                    setCapsLock(false);
                  }}
                  onKeyUp={handleKeyEvent}
                  onKeyDown={handleKeyEvent}
                  placeholder="Create a strong password"
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? "password-error" : undefined}
                  className={`input py-3 pr-16 pl-11 ${passwordError ? "border-red-400" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((show) => !show)}
                  className="absolute inset-y-0 right-3 cursor-pointer text-xs font-semibold text-slate-500 transition hover:text-[#8b6247]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {capsLock && (
                <p className="animate-pop mt-1.5 text-xs font-medium text-[#a86f48]">
                  Caps Lock is on
                </p>
              )}

              {form.password && !copied && passedRules === PASSWORD_RULES.length && (
                <button
                  type="button"
                  onClick={copyPassword}
                  className="animate-pop mt-1.5 cursor-pointer text-xs font-semibold text-slate-500 hover:text-[#8b6247]"
                >
                  Copy password
                </button>
              )}
              {copied && (
                <p className="animate-pop mt-1.5 text-xs font-medium text-emerald-600">
                  Copied. Keep it somewhere safe.
                </p>
              )}

              {form.password && (
                <div className="animate-fade-in mt-3">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-1 gap-1">
                      {PASSWORD_RULES.map((rule, index) => (
                        <span
                          key={rule.label}
                          className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                            index < passedRules ? strength.bar : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`w-14 text-right text-xs font-semibold ${strength.text}`}>
                      {strength.label}
                    </span>
                  </div>

                  <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                    {PASSWORD_RULES.map((rule) => {
                      const ok = rule.test(form.password, form);

                      return (
                        <li
                          key={rule.label}
                          className={`flex items-center gap-2 text-xs transition-colors ${
                            ok ? "text-emerald-600" : "text-slate-400"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                              ok ? "bg-emerald-100" : "bg-slate-100"
                            }`}
                          >
                            {ok ? "\u2713" : ""}
                          </span>
                          {rule.label}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <FieldError id="password-error">{passwordError}</FieldError>
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="label">
                Confirm password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                  <Icon path={ICONS.lock} />
                </span>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Repeat your password"
                  aria-invalid={Boolean(confirmError)}
                  aria-describedby={confirmError ? "confirm-error" : undefined}
                  className={`input py-3 pl-11 ${confirmError ? "border-red-400" : ""}`}
                />
              </div>

              <FieldError id="confirm-error">{confirmError}</FieldError>

              {!confirmError && form.confirmPassword && form.password === form.confirmPassword && (
                <p className="animate-pop mt-1.5 text-xs font-medium text-emerald-600">
                  Passwords match
                </p>
              )}
              {!confirmError && form.confirmPassword && form.password !== form.confirmPassword && (
                <p className="animate-pop mt-1.5 text-xs font-medium text-slate-500">
                  Passwords do not match yet
                </p>
              )}
            </div>

            {/* Confirmation */}
            <div>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-600 select-none">
                <input
                  id="accepted"
                  type="checkbox"
                  name="accepted"
                  checked={form.accepted}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300"
                  style={{ accentColor: "#8b6247" }}
                />
                I confirm that the information I provide is accurate and that I will use
                ScholarMatch responsibly.
              </label>
              <FieldError id="accepted-error">{acceptedError}</FieldError>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full bg-[#8b6247]! py-3 text-base hover:bg-[#745039]! active:bg-[#623e29]! focus:ring-[#a77b5a]!"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm font-medium text-white drop-shadow">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#fff7ed] underline decoration-[#d3b79a] underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Register;
