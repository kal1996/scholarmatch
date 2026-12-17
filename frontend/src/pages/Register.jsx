import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Globe2,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import api from "../api";
import { getHomePathForRole, useAuth } from "../context/AuthContext";
import { getProviderDomainStatus } from "../utils/providerVerification";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function readErrorMessage(error, fallback) {
  if (!error.response) return "Cannot reach the server. Make sure the backend is running.";
  const message = error.response.data?.message;
  if (!message) return fallback;
  try {
    const issues = JSON.parse(message);
    if (Array.isArray(issues)) return issues.map((issue) => issue.message).join(". ");
  } catch {
    return message;
  }
  return message;
}

function PasswordField({ id, label, value, onChange, onBlur, show, onToggle, error, autocomplete = "new-password", placeholder }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">{label}</label>
      <div className="relative">
        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          autoComplete={autocomplete}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className={`h-12 w-full rounded-xl border bg-white pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 ${error ? "border-red-400" : "border-sky-100"}`}
        />
        <button type="button" onClick={onToggle} aria-label={show ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-sky-600">
          {show ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

function Register() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("STUDENT");
  const [form, setForm] = useState({
    name: "",
    email: "",
    orgName: "",
    officialEmail: "",
    website: "",
    country: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  if (isAuthenticated) return <Navigate to={getHomePathForRole(user.role)} replace />;

  function setField(event) {
    const { name, value } = event.target;
    if (name === "name") {
      const cleaned = value
        .replace(/[^\p{L}\s]/gu, "")
        .slice(0, 100);
      setForm((current) => ({ ...current, [name]: cleaned }));
      setServerError("");
      return;
    }
    setForm((current) => ({ ...current, [name]: value }));
    setServerError("");
  }

  function touch(event) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  function chooseRole(nextRole) {
    setRole(nextRole);
    setTouched({});
    setServerError("");
  }

  const providerStatus = role === "PROVIDER"
    ? getProviderDomainStatus(form.officialEmail, form.website)
    : null;

  function validate() {
    const errors = {};
    if (role === "STUDENT") {
      const name = form.name.trim().replace(/\s+/g, " ");
      if (!name) errors.name = "Please enter your full name.";
      else if (name.replace(/\s/g, "").length < 6) errors.name = "Name must contain at least 6 letters.";
      else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";
      else if (!/^\p{L}+(?:\s\p{L}+)*$/u.test(name)) {
        errors.name = "Use letters and spaces only.";
      } else if (/\s{2,}/.test(form.name)) errors.name = "Remove extra spaces.";
      if (!EMAIL_REGEX.test(form.email.trim())) errors.email = "Please enter a valid email address.";
      if (form.password.length < 8) errors.password = "Password must be at least 8 characters.";
      else if (!/[A-Z]/.test(form.password)) errors.password = "Password must include an uppercase letter.";
      else if (!/[a-z]/.test(form.password)) errors.password = "Password must include a lowercase letter.";
      else if (!/\d/.test(form.password)) errors.password = "Password must include a number.";
      else if (!/[^A-Za-z0-9\s]/.test(form.password)) errors.password = "Password must include a special character.";
      if (!form.confirmPassword) errors.confirmPassword = "Please confirm your password.";
      else if (form.password !== form.confirmPassword) errors.confirmPassword = "Passwords do not match.";
    } else {
      if (form.orgName.trim().length < 2) errors.orgName = "Please enter your organization name.";
      if (!EMAIL_REGEX.test(form.officialEmail.trim())) errors.officialEmail = "Please enter a valid official email.";
      if (!form.website.trim()) errors.website = "Please enter your organization website.";
      else if (providerStatus?.state === "invalid-website") errors.website = providerStatus.message;
      if (form.officialEmail.trim() && providerStatus?.state === "free-email") errors.officialEmail = "Must match organization domain; free emails like @gmail.com are blocked.";
      if (form.officialEmail.trim() && form.website.trim() && ["mismatch", "free-email"].includes(providerStatus?.state)) {
        errors.officialEmail = providerStatus.message;
      }
      if (!form.country.trim()) errors.country = "Please select your country.";
      if (form.password.length < 8) errors.password = "Password must be at least 8 characters.";
      else if (!/[A-Z]/.test(form.password)) errors.password = "Password must include an uppercase letter.";
      else if (!/[a-z]/.test(form.password)) errors.password = "Password must include a lowercase letter.";
      else if (!/\d/.test(form.password)) errors.password = "Password must include a number.";
      else if (!/[^A-Za-z0-9\s]/.test(form.password)) errors.password = "Password must include a special character.";
    }
    return errors;
  }

  const errors = validate();
  const visibleError = (field) => touched[field] ? errors[field] : "";

  async function handleRegistration(event) {
    event.preventDefault();
    setServerError("");
    setTouched(role === "STUDENT"
      ? { name: true, email: true, password: true, confirmPassword: true }
      : { orgName: true, officialEmail: true, website: true, country: true, password: true });

    const nextErrors = validate();
    const firstField = Object.keys(nextErrors)[0];
    if (firstField) {
      document.getElementById(firstField)?.focus();
      return;
    }

    setLoading(true);
    try {
      if (role === "PROVIDER") {
        await api.post("/auth/register-provider", {
          name: form.orgName.trim(),
          email: form.officialEmail.trim(),
          orgName: form.orgName.trim(),
          officialEmail: form.officialEmail.trim(),
          website: form.website.trim(),
          country: form.country.trim(),
          password: form.password,
        });
        navigate("/login", {
          replace: true,
          state: {
            registeredEmail: form.officialEmail.trim(),
            message: "Provider registration submitted. Please sign in to continue.",
          },
        });
      } else {
        const response = await api.post("/auth/register", {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        login(response.data.token, response.data.user);
      }
    } catch (error) {
      setServerError(readErrorMessage(error, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "h-12 w-full rounded-xl border border-sky-100 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20";

  return (
    <main className="min-h-[calc(100vh-72px)] lg:grid lg:grid-cols-[45%_55%]">
      <section className="relative hidden min-h-[calc(100vh-72px)] overflow-hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=88"
          alt="University students celebrating at graduation"
          className="absolute inset-0 h-full w-full object-cover mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-sky-100/90 via-cyan-50/75 to-blue-100/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(255,255,255,0.85),transparent_35%)]" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12 xl:p-16">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-sky-600 shadow-lg shadow-sky-300/30">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold text-slate-900">ScholarMatch</span>
          </Link>

          <div className="max-w-[520px]">
            <h1 className="text-[44px] font-extrabold leading-[1.08] tracking-[-0.04em] text-slate-900 xl:text-[52px]">
              Your Next Global Opportunity Starts Here.
            </h1>
            <p className="mt-5 max-w-[480px] text-base leading-7 text-slate-600">
              Join thousands of students and verified universities connecting through intelligent scholarship matching.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/65 p-4 text-sm font-bold text-slate-700 shadow-xl shadow-sky-300/20 backdrop-blur-xl">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>✓ 100% Verified Institutions • ✓ Instant Match Scoring</span>
          </div>
        </div>
      </section>

      <section className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-[#F8FCFF] px-5 py-10 sm:px-8 lg:px-10 xl:px-16">
        <div className="w-full max-w-[620px]">
          <div className="mb-7 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-md"><GraduationCap className="h-5 w-5" /></span>
              <span className="font-extrabold text-slate-900">ScholarMatch</span>
            </Link>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-sky-600">Create your account</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[38px]">Start where your potential meets opportunity.</h2>
          </div>

          <div className="mt-6 grid grid-cols-2 rounded-2xl border border-sky-100 bg-sky-50/60 p-1.5" role="tablist" aria-label="Account role">
            <button type="button" role="tab" aria-selected={role === "STUDENT"} onClick={() => chooseRole("STUDENT")} className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${role === "STUDENT" ? "bg-white text-sky-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
              <GraduationCap className="h-4 w-4" /> I am a Student
            </button>
            <button type="button" role="tab" aria-selected={role === "PROVIDER"} onClick={() => chooseRole("PROVIDER")} className={`flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold transition ${role === "PROVIDER" ? "bg-white text-sky-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
              <Building2 className="h-4 w-4" /> I am a Provider
            </button>
          </div>

          {serverError && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{serverError}</div>}

          <form onSubmit={handleRegistration} noValidate className="mt-6 space-y-4">
            {role === "STUDENT" ? (
              <>
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Full Name</label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="name"
                      name="name"
                      value={form.name}
                      onChange={setField}
                      onBlur={touch}
                      autoComplete="name"
                      maxLength={100}
                      placeholder="Your full name"
                      aria-invalid={Boolean(visibleError("name"))}
                      className={`${inputClass} pl-10 ${visibleError("name") ? "border-red-400" : ""}`}
                    />
                  </div>
                  {visibleError("name") ? (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{visibleError("name")}</p>
                  ) : form.name.trim() ? (
                    <p className="mt-1.5 text-xs font-medium text-emerald-600">✓ Valid name format</p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-slate-400">Letters only; at least 6 letters, up to 100 characters.</p>
                  )}
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input id="email" name="email" type="email" value={form.email} onChange={setField} onBlur={touch} autoComplete="email" placeholder="you@example.com" className={`${inputClass} pl-10 ${visibleError("email") ? "border-red-400" : ""}`} />
                  </div>
                  {visibleError("email") && <p className="mt-1.5 text-xs font-medium text-red-600">{visibleError("email")}</p>}
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="orgName" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Organization / University Name</label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input id="orgName" name="orgName" value={form.orgName} onChange={setField} onBlur={touch} autoComplete="organization" placeholder="University or foundation name" className={`${inputClass} pl-10 ${visibleError("orgName") ? "border-red-400" : ""}`} />
                  </div>
                  {visibleError("orgName") && <p className="mt-1.5 text-xs font-medium text-red-600">{visibleError("orgName")}</p>}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="officialEmail" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Official Organization Email</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input id="officialEmail" name="officialEmail" type="email" value={form.officialEmail} onChange={setField} onBlur={touch} autoComplete="email" placeholder="admissions@university.edu" className={`${inputClass} pl-10 ${visibleError("officialEmail") ? "border-red-400" : ""}`} />
                    </div>
                    {visibleError("officialEmail") ? (
                      <p className="mt-1.5 text-xs font-medium text-red-600">{visibleError("officialEmail")}</p>
                    ) : (
                      <p className="mt-1.5 text-[11px] leading-4 text-slate-500">Must match organization domain; free emails like @gmail.com are blocked.</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="website" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Official Website URL</label>
                    <div className="relative">
                      <Globe2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input id="website" name="website" type="url" value={form.website} onChange={setField} onBlur={touch} autoComplete="url" placeholder="https://..." className={`${inputClass} pl-10 ${visibleError("website") ? "border-red-400" : ""}`} />
                    </div>
                    {visibleError("website") && <p className="mt-1.5 text-xs font-medium text-red-600">{visibleError("website")}</p>}
                  </div>
                </div>
                {providerStatus?.state === "matched" && (
                  <p className="flex items-center gap-2 text-xs font-bold text-emerald-700"><BadgeCheck className="h-4 w-4" /> Official email domain matches the organization website.</p>
                )}
                <div>
                  <label htmlFor="country" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Country</label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select id="country" name="country" value={form.country} onChange={setField} onBlur={touch} className={`${inputClass} appearance-none pl-10 pr-8 ${visibleError("country") ? "border-red-400" : ""}`}>
                      <option value="">Select country</option>
                      <option>Ethiopia</option><option>Germany</option><option>United Kingdom</option><option>United States</option><option>Canada</option><option>Australia</option><option>Other</option>
                    </select>
                  </div>
                  {visibleError("country") && <p className="mt-1.5 text-xs font-medium text-red-600">{visibleError("country")}</p>}
                </div>
              </>
            )}

            <div className={role === "STUDENT" ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
              <PasswordField id="password" label="Password" value={form.password} onChange={setField} onBlur={touch} show={showPassword} onToggle={() => setShowPassword((show) => !show)} error={visibleError("password")} />
              {role === "STUDENT" && (
                <PasswordField id="confirmPassword" label="Confirm Password" value={form.confirmPassword} onChange={setField} onBlur={touch} show={showPassword} onToggle={() => setShowPassword((show) => !show)} error={visibleError("confirmPassword")} />
              )}
            </div>
            {form.password && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-slate-500">
                {[
                  [form.password.length >= 8, "At least 8 characters"],
                  [/[A-Z]/.test(form.password), "Uppercase letter"],
                  [/[a-z]/.test(form.password), "Lowercase letter"],
                  [/\d/.test(form.password), "Number"],
                  [/[^A-Za-z0-9\s]/.test(form.password), "Special character"],
                ].map(([valid, label]) => (
                  <span key={label} className={valid ? "font-medium text-emerald-600" : ""}>
                    {valid ? "✓" : "•"} {label}
                  </span>
                ))}
              </div>
            )}

            <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 text-sm font-bold text-white shadow-lg shadow-sky-200/70 transition hover:-translate-y-0.5 hover:from-sky-500 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Creating account...</> : "Create Account"}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link to="/login" className="font-bold text-sky-600 transition hover:text-sky-700">Log in</Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Register;
