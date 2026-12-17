import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api";
import { useAuth } from "../../context/AuthContext";

/* ============================================================
   Data and rules
   ============================================================ */

const DEGREES = [
  { value: "DIPLOMA", label: "Diploma", text: "Technical or vocational" },
  { value: "BACHELOR", label: "Bachelor's", text: "Undergraduate degree" },
  { value: "MASTER", label: "Master's", text: "Postgraduate degree" },
  { value: "PHD", label: "PhD", text: "Doctoral degree" },
];

const EMPTY_FORM = {
  university: "",
  degreeLevel: "",
  major: "",
  gpa: "",
  graduationYear: "",
  country: "",
  phone: "",
  language: "",
  skills: "",
  interests: "",
};

// Fields counted in the completion ring (same list as the dashboard)
const COMPLETION_FIELDS = [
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

// The recommendation engine scores these four fields
const MATCH_FIELDS = ["degreeLevel", "major", "gpa", "country"];

const CURRENT_YEAR = new Date().getFullYear();

const COUNTRIES = [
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

const MAJOR_SUGGESTIONS = [
  "Computer Science", "Information Technology", "Software Engineering", "Electrical Engineering",
  "Mechanical Engineering", "Civil Engineering", "Medicine", "Nursing", "Public Health", "Pharmacy",
  "Business Administration", "Economics", "Accounting", "Law", "Education", "Agriculture",
  "Environmental Science", "Biology", "Chemistry", "Physics", "Mathematics", "Architecture",
  "Psychology", "Sociology", "Political Science", "Journalism",
];

const SKILL_SUGGESTIONS = [
  "Programming", "Data analysis", "Research", "Leadership", "Teamwork", "Public speaking",
  "Writing", "Design", "Project management", "Volunteering",
];

const INTEREST_SUGGESTIONS = [
  "Artificial intelligence", "Renewable energy", "Public health", "Entrepreneurship", "Education",
  "Climate change", "Agriculture", "Human rights", "Technology for development", "Community service",
];

function toForm(profile) {
  const text = (value) => (value === null || value === undefined ? "" : String(value));

  return {
    university: text(profile.university),
    degreeLevel: text(profile.degreeLevel),
    major: text(profile.major),
    gpa: text(profile.gpa),
    graduationYear: text(profile.graduationYear),
    country: text(profile.country),
    phone: text(profile.phone),
    language: text(profile.language),
    skills: text(profile.skills),
    interests: text(profile.interests),
  };
}

// Empty fields are sent as null, so the matching engine treats them as "not set"
function toPayload(form) {
  const text = (value) => value.trim() || null;

  return {
    university: text(form.university),
    degreeLevel: form.degreeLevel || null,
    major: text(form.major),
    gpa: form.gpa.trim() === "" ? null : Number(form.gpa),
    graduationYear: form.graduationYear.trim() === "" ? null : Number(form.graduationYear),
    country: text(form.country),
    phone: text(form.phone),
    language: text(form.language),
    skills: text(form.skills),
    interests: text(form.interests),
  };
}

function validate(form) {
  const errors = {};
  const tooLong = (value, max) => value.trim().length > max;

  if (tooLong(form.university, 150)) errors.university = "Keep the name under 150 characters.";
  if (tooLong(form.major, 100)) errors.major = "Keep the major under 100 characters.";
  if (tooLong(form.country, 100)) errors.country = "Keep the country under 100 characters.";
  if (tooLong(form.language, 100)) errors.language = "Keep this under 100 characters.";

  if (form.gpa.trim() !== "") {
    const gpa = Number(form.gpa);

    if (Number.isNaN(gpa)) {
      errors.gpa = "Enter your GPA as a number, like 3.6.";
    } else if (gpa < 0 || gpa > 4) {
      errors.gpa = "GPA must be between 0 and 4.0.";
    }
  }

  if (form.graduationYear.trim() !== "") {
    const year = Number(form.graduationYear);

    if (!Number.isInteger(year)) {
      errors.graduationYear = "Enter a year, like 2027.";
    } else if (year < 1980 || year > CURRENT_YEAR + 10) {
      errors.graduationYear = `Year must be between 1980 and ${CURRENT_YEAR + 10}.`;
    }
  }

  if (form.phone.trim() !== "" && !/^\+?[0-9\s\-()]{7,20}$/.test(form.phone.trim())) {
    errors.phone = "Use 7 to 20 digits. You may include +, spaces, dashes or brackets.";
  }

  if (form.skills.length > 500) errors.skills = "Too many skills. Remove a few.";
  if (form.interests.length > 500) errors.interests = "Too many interests. Remove a few.";

  return errors;
}

// Order used to jump to the first problem when saving
const FIELD_ORDER = [
  "university", "major", "gpa", "graduationYear", "country", "phone", "language", "skills", "interests",
];

function isFilled(value) {
  return String(value).trim() !== "";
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
  alert: "M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z",
};

function Field({ id, label, error, hint, matching, children }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <label htmlFor={id} className="label mb-0">
          {label}
        </label>
        {matching && (
          <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand-700 uppercase">
            Used for matching
          </span>
        )}
      </div>

      {children}

      {error ? (
        <p id={`${id}-error`} role="alert" className="animate-pop mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}

function SectionCard({ title, text, delay, children }) {
  return (
    <section className="reveal card" style={{ "--delay": `${delay}ms` }}>
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1 mb-6 text-sm text-slate-500">{text}</p>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/* Type a word and press Enter or comma to add it as a chip */
function TagInput({ id, value, onChange, onBlur, placeholder, suggestions, hasError }) {
  const [draft, setDraft] = useState("");

  const tags = value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  function commit(tag) {
    const clean = tag.trim().slice(0, 40);

    if (!clean) return;

    const exists = tags.some((item) => item.toLowerCase() === clean.toLowerCase());

    if (!exists && tags.length < 15) {
      onChange([...tags, clean].join(", "));
    }

    setDraft("");
  }

  function removeTag(tag) {
    onChange(tags.filter((item) => item !== tag).join(", "));
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commit(draft);
    } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  }

  const available = suggestions.filter(
    (suggestion) => !tags.some((tag) => tag.toLowerCase() === suggestion.toLowerCase())
  );

  return (
    <div>
      <div
        className={`flex min-h-12 flex-wrap items-center gap-2 rounded-xl border bg-white px-3 py-2 transition focus-within:border-brand-400 ${
          hasError ? "border-red-400" : "border-slate-200"
        }`}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="animate-pop inline-flex items-center gap-1 rounded-full bg-brand-100 py-1 pr-1.5 pl-3 text-xs font-semibold text-brand-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              aria-label={`Remove ${tag}`}
              className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full hover:bg-brand-200"
            >
              <Icon path={ICON.close} className="h-3 w-3" />
            </button>
          </span>
        ))}

        <input
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            commit(draft);
            onBlur();
          }}
          placeholder={tags.length === 0 ? placeholder : "Add another..."}
          className="min-w-32 flex-1 bg-transparent py-1 text-sm text-slate-800 outline-none placeholder:text-slate-400"
        />
      </div>

      {available.length > 0 && tags.length < 15 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-400">Quick add:</span>
          {available.slice(0, 6).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => commit(suggestion)}
              className="cursor-pointer rounded-full border border-dashed border-slate-300 px-2.5 py-0.5 text-xs text-slate-500 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CompletionRing({ percent }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 90 90" aria-hidden="true">
        <circle cx="45" cy="45" r={radius} fill="none" strokeWidth="8" className="stroke-slate-200" />
        <circle
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-brand-600 transition-all duration-700 ease-out"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-xl font-extrabold text-slate-900">
        {percent}%
      </span>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading your profile">
      <div className="skeleton h-32" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="skeleton h-80" />
          <div className="skeleton h-64" />
        </div>
        <div className="skeleton h-80" />
      </div>
    </div>
  );
}

/* ============================================================
   Page
   ============================================================ */

function StudentProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [initial, setInitial] = useState(EMPTY_FORM);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  /* ---------- Load the profile (404 means "create mode") ---------- */

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const response = await api.get("/profile");

        if (cancelled) return;

        const loaded = toForm(response.data.profile);

        setForm(loaded);
        setInitial(loaded);
        setHasProfile(true);
        setLoadError("");
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 404) {
          setHasProfile(false);
          setLoadError("");
        } else {
          setLoadError(
            err.response
              ? err.response.data?.message || "Could not load your profile."
              : "Cannot reach the server. Check that the backend is running."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined;

    function warn(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /* ---------- Form handling ---------- */

  const errors = validate(form);

  function fieldError(field) {
    return touched[field] ? errors[field] : "";
  }

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setSaveError("");
    setJustSaved(false);
  }

  function handleChange(event) {
    setField(event.target.name, event.target.value);
  }

  function markTouched(field) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  function handleBlur(event) {
    markTouched(event.target.name);
  }

  function resetChanges() {
    setForm(initial);
    setTouched({});
    setSaveError("");
    setJustSaved(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSaveError("");
    setTouched(Object.fromEntries(FIELD_ORDER.map((field) => [field, true])));

    const firstProblem = FIELD_ORDER.find((field) => errors[field]);

    if (firstProblem) {
      document.getElementById(firstProblem)?.focus();
      return;
    }

    setSaving(true);

    try {
      const payload = toPayload(form);

      const response = hasProfile
        ? await api.put("/profile", payload)
        : await api.post("/profile", payload);

      const saved = toForm(response.data.profile);

      if (!hasProfile) {
        // First time: go straight to the dashboard to see the matches
        navigate("/student/dashboard", { replace: true });
        return;
      }

      setForm(saved);
      setInitial(saved);
      setTouched({});
      setJustSaved(true);
    } catch (err) {
      // 409 on create means a profile already exists: switch to edit mode
      if (err.response?.status === 409) {
        setHasProfile(true);
        setSaveError("A profile already exists, so we switched to edit mode. Press Save again.");
      } else {
        setSaveError(
          err.response
            ? err.response.data?.message || "Could not save your profile. Please try again."
            : "Cannot reach the server. Check that the backend is running."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  /* ---------- Derived values ---------- */

  const filledCount = COMPLETION_FIELDS.filter((field) => isFilled(form[field.key])).length;
  const percent = Math.round((filledCount / COMPLETION_FIELDS.length) * 100);
  const missing = COMPLETION_FIELDS.filter((field) => !isFilled(form[field.key]));
  const matchFilled = MATCH_FIELDS.filter((key) => isFilled(form[key])).length;

  const countryUnknown =
    isFilled(form.country) &&
    !COUNTRIES.some((country) => country.toLowerCase() === form.country.trim().toLowerCase());

  const initialLetter = user?.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <main className="container-page py-8">
      {loading ? (
        <LoadingSkeleton />
      ) : loadError ? (
        <div role="alert" className="card mx-auto max-w-lg text-center">
          <h1 className="text-2xl font-bold">We could not load your profile</h1>
          <p className="mt-2 text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadKey((key) => key + 1);
            }}
            className="btn-primary mt-6"
          >
            Try again
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* ---------- Header ---------- */}
          <section className="reveal relative overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/70 to-blue-50 p-8 text-slate-900 shadow-lift">
            <div className="animate-float pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

            <div className="relative flex flex-wrap items-center gap-5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 font-display text-3xl font-extrabold">
                {initialLetter}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold tracking-widest text-sky-700 uppercase">
                  {hasProfile ? "Your profile" : "Create your profile"}
                </p>
                <h1 className="mt-1 truncate text-3xl font-extrabold text-slate-900">{user?.name}</h1>
                <p className="truncate text-sm text-slate-600">{user?.email}</p>
              </div>
              <Link to="/student/dashboard" className="btn border border-sky-200 bg-white/70 text-sky-700 hover:bg-white">
                Back to dashboard
              </Link>
            </div>

            {!hasProfile && (
              <p className="relative mt-5 max-w-2xl text-slate-600">
                Tell us about your studies. The four fields marked <strong>Used for matching</strong> decide
                which scholarships we recommend, so fill those in first.
              </p>
            )}
          </section>

          {justSaved && (
            <div
              role="status"
              className="animate-pop flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
            >
              <span className="flex items-center gap-2 font-medium">
                <Icon path={ICON.check} className="h-5 w-5" />
                Profile saved. Your recommendations are updated.
              </span>
              <Link to="/student/dashboard" className="font-semibold underline">
                See my matches
              </Link>
            </div>
          )}

          {saveError && (
            <div
              role="alert"
              className="animate-pop flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <Icon path={ICON.alert} className="mt-0.5 h-5 w-5 shrink-0" />
              {saveError}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            {/* ---------- Form sections ---------- */}
            <div className="space-y-6 lg:col-span-2">
              <SectionCard
                title="Education"
                text="Where you study and what you study."
                delay={80}
              >
                <Field id="university" label="University or college" error={fieldError("university")}>
                  <input
                    id="university"
                    name="university"
                    value={form.university}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    autoComplete="organization"
                    placeholder="Kombolcha Polytechnic College"
                    aria-invalid={Boolean(fieldError("university"))}
                    className={`input py-3 ${fieldError("university") ? "border-red-400" : ""}`}
                  />
                </Field>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="label mb-0 flex items-center gap-2">
                      Degree level
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-brand-700 uppercase">
                        Used for matching
                      </span>
                    </span>
                    {form.degreeLevel && (
                      <button
                        type="button"
                        onClick={() => setField("degreeLevel", "")}
                        className="cursor-pointer text-xs font-semibold text-slate-400 hover:text-red-600"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Degree level">
                    {DEGREES.map((degree) => {
                      const selected = form.degreeLevel === degree.value;

                      return (
                        <button
                          key={degree.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setField("degreeLevel", degree.value)}
                          className={`cursor-pointer rounded-2xl border-2 p-3 text-left transition duration-200 ${
                            selected
                              ? "border-brand-500 bg-brand-50 shadow-soft"
                              : "border-slate-200 bg-white hover:border-brand-200"
                          }`}
                        >
                          <span className="block text-sm font-bold text-slate-900">{degree.label}</span>
                          <span className="mt-0.5 block text-xs leading-4 text-slate-500">{degree.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Field
                  id="major"
                  label="Major or field of study"
                  matching
                  error={fieldError("major")}
                  hint="Pick a suggestion or type your own."
                >
                  <input
                    id="major"
                    name="major"
                    list="major-options"
                    value={form.major}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Computer Science"
                    aria-invalid={Boolean(fieldError("major"))}
                    className={`input py-3 ${fieldError("major") ? "border-red-400" : ""}`}
                  />
                  <datalist id="major-options">
                    {MAJOR_SUGGESTIONS.map((major) => (
                      <option key={major} value={major} />
                    ))}
                  </datalist>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    id="gpa"
                    label="GPA (out of 4.0)"
                    matching
                    error={fieldError("gpa")}
                    hint="Scholarships with a minimum GPA need this."
                  >
                    <input
                      id="gpa"
                      name="gpa"
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      max="4"
                      value={form.gpa}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="3.60"
                      aria-invalid={Boolean(fieldError("gpa"))}
                      className={`input py-3 ${fieldError("gpa") ? "border-red-400" : ""}`}
                    />
                  </Field>

                  <Field
                    id="graduationYear"
                    label="Graduation year"
                    error={fieldError("graduationYear")}
                    hint="Expected or past."
                  >
                    <input
                      id="graduationYear"
                      name="graduationYear"
                      type="number"
                      inputMode="numeric"
                      value={form.graduationYear}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder={String(CURRENT_YEAR + 1)}
                      aria-invalid={Boolean(fieldError("graduationYear"))}
                      className={`input py-3 ${fieldError("graduationYear") ? "border-red-400" : ""}`}
                    />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard
                title="About you"
                text="Your location and how providers can reach you."
                delay={160}
              >
                <Field
                  id="country"
                  label="Country"
                  matching
                  error={fieldError("country")}
                  hint={
                    countryUnknown
                      ? "Not in our list. Choose a country from the suggestions for the best matches."
                      : "Start typing and pick your country."
                  }
                >
                  <input
                    id="country"
                    name="country"
                    list="country-options"
                    autoComplete="country-name"
                    value={form.country}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Ethiopia"
                    aria-invalid={Boolean(fieldError("country"))}
                    className={`input py-3 ${fieldError("country") ? "border-red-400" : ""}`}
                  />
                  <datalist id="country-options">
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country} />
                    ))}
                  </datalist>
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="phone" label="Phone number" error={fieldError("phone")}>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="+251 911 000 000"
                      aria-invalid={Boolean(fieldError("phone"))}
                      className={`input py-3 ${fieldError("phone") ? "border-red-400" : ""}`}
                    />
                  </Field>

                  <Field id="language" label="Languages" error={fieldError("language")}>
                    <input
                      id="language"
                      name="language"
                      value={form.language}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Amharic, English"
                      aria-invalid={Boolean(fieldError("language"))}
                      className={`input py-3 ${fieldError("language") ? "border-red-400" : ""}`}
                    />
                  </Field>
                </div>
              </SectionCard>

              <SectionCard
                title="Skills and interests"
                text="Type a word and press Enter to add it."
                delay={240}
              >
                <Field id="skills" label="Skills" error={fieldError("skills")}>
                  <TagInput
                    id="skills"
                    value={form.skills}
                    onChange={(value) => setField("skills", value)}
                    onBlur={() => markTouched("skills")}
                    placeholder="e.g. Programming"
                    suggestions={SKILL_SUGGESTIONS}
                    hasError={Boolean(fieldError("skills"))}
                  />
                </Field>

                <Field id="interests" label="Interests" error={fieldError("interests")}>
                  <TagInput
                    id="interests"
                    value={form.interests}
                    onChange={(value) => setField("interests", value)}
                    onBlur={() => markTouched("interests")}
                    placeholder="e.g. Renewable energy"
                    suggestions={INTEREST_SUGGESTIONS}
                    hasError={Boolean(fieldError("interests"))}
                  />
                </Field>
              </SectionCard>
            </div>

            {/* ---------- Sidebar ---------- */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              <section className="reveal card" style={{ "--delay": "120ms" }}>
                <h2 className="text-xl font-bold">Completion</h2>

                <div className="mt-5 flex items-center gap-5">
                  <CompletionRing percent={percent} />
                  <div>
                    <p className="font-semibold text-slate-900">
                      {percent === 100 ? "All done!" : `${filledCount} of ${COMPLETION_FIELDS.length} filled`}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Matching details: {matchFilled} of {MATCH_FIELDS.length}
                    </p>
                  </div>
                </div>

                {missing.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                      Still missing
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {missing.map((field) => (
                        <span
                          key={field.key}
                          className={`chip ${
                            MATCH_FIELDS.includes(field.key) ? "bg-accent-100 text-accent-600" : ""
                          }`}
                        >
                          {field.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <section className="reveal card" style={{ "--delay": "200ms" }}>
                <p
                  className={`mb-4 flex items-center gap-2 text-sm font-medium ${
                    dirty ? "text-accent-600" : "text-slate-500"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${dirty ? "bg-accent-500" : "bg-emerald-500"}`} />
                  {dirty ? "You have unsaved changes" : hasProfile ? "All changes saved" : "Nothing entered yet"}
                </p>

                <button
                  type="submit"
                  disabled={saving || (hasProfile && !dirty)}
                  className="btn-primary w-full py-3"
                >
                  {saving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Saving...
                    </>
                  ) : hasProfile ? (
                    "Save changes"
                  ) : (
                    "Create profile"
                  )}
                </button>

                {hasProfile && dirty && (
                  <button type="button" onClick={resetChanges} disabled={saving} className="btn-ghost mt-2 w-full">
                    Discard changes
                  </button>
                )}
              </section>
            </aside>
          </div>
        </form>
      )}
    </main>
  );
}

export default StudentProfile;
