import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import api from "../api";
import { getHomePathForRole, useAuth } from "../context/AuthContext";
import loginEducationImage from "../assets/login-education.png";

const REMEMBER_KEY = "rememberedEmail";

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

// Read the email saved by "Remember my email" (if any)
function getRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_KEY) || "";
  } catch {
    return "";
  }
}

const highlights = [
  { title: "Smart matching", text: "Scholarships ranked for your profile" },
  { title: "One place", text: "Track every application and status" },
  { title: "Never late", text: "Save favourites and watch deadlines" },
];

function Icon({ path }) {
  return (
    <svg
      className="h-5 w-5"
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

const ICONS = {
  mail: "M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  lock: "M16 11V8a4 4 0 10-8 0v3m-2 0h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z",
};

function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState(() => ({
    email: location.state?.registeredEmail || getRememberedEmail(),
    password: "",
  }));
  const [rememberEmail, setRememberEmail] = useState(() =>
    Boolean(location.state?.registeredEmail || getRememberedEmail())
  );
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [error, setError] = useState("");
  const [successNotice] = useState(() => location.state?.message || "");
  const [loading, setLoading] = useState(false);

  // Where to go after login: the page they wanted, or their own dashboard
  const redirectTo = location.state?.from?.pathname;

  // Already logged in (or just logged in): leave this page
  if (isAuthenticated) {
    return <Navigate to={redirectTo || getHomePathForRole(user?.role)} replace />;
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleKeyEvent(event) {
    setCapsLock(event.getModifierState("CapsLock"));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const email = form.email.trim();

    try {
      const response = await api.post("/auth/login", {
        email,
        password: form.password,
      });

      const { token, user: loggedInUser } = response.data;

      try {
        if (rememberEmail) {
          localStorage.setItem(REMEMBER_KEY, email);
        } else {
          localStorage.removeItem(REMEMBER_KEY);
        }
      } catch {
        // Storage not available: ignore, login still works
      }

      // Saves the session; this page then redirects automatically
      login(token, loggedInUser);
    } catch (err) {
      setError(
        readErrorMessage(err, "Login failed. Please check your email and password.")
      );
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_1fr]">
      {/* ---------- Form side ---------- */}
      <section className="flex items-center justify-center bg-gradient-to-br from-[#f7fbff] via-white to-[#eaf6ff] px-6 py-12">
        <div className="reveal w-full max-w-md">
          <p className="chip bg-[#dff3ff] text-[#075985]">Student, provider and admin login</p>

          <h1 className="mt-4 text-4xl font-extrabold tracking-tight">
            Sign in to <span className="text-[#0369a1]">ScholarMatch</span>
          </h1>
          <p className="mt-3 text-slate-600">
            Enter your details to open your dashboard.
          </p>

          {/* Success banner from registration */}
          {successNotice && (
            <div
              role="status"
              className="animate-pop mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 flex items-start gap-3 shadow-soft"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                ✓
              </span>
              <p className="font-medium leading-relaxed">{successNotice}</p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="animate-pop mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Email */}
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
                  placeholder="you@example.com"
                  required
                  className="input py-3 pl-11"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                  <Icon path={ICONS.lock} />
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  onKeyUp={handleKeyEvent}
                  onKeyDown={handleKeyEvent}
                  onBlur={() => setCapsLock(false)}
                  placeholder="Enter your password"
                  required
                  className="input py-3 pr-16 pl-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((show) => !show)}
                  className="absolute inset-y-0 right-3 cursor-pointer text-xs font-semibold text-slate-500 transition hover:text-[#0369a1]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {capsLock && (
                <p className="animate-pop mt-1.5 text-xs font-medium text-[#0284c7]">
                  Caps Lock is on
                </p>
              )}
            </div>

            {/* Remember + forgot */}
            <div className="flex items-center justify-between gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberEmail}
                  onChange={(event) => setRememberEmail(event.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-slate-300"
                  style={{ accentColor: "#0284c7" }}
                />
                Remember my email
              </label>

              <Link
                to="/forgot-password"
                className="cursor-pointer text-sm font-semibold text-[#0369a1] transition hover:text-[#075985] hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full bg-[#0369a1]! py-3 text-base hover:bg-[#075985]! active:bg-[#0c4a6e]! focus:ring-[#38bdf8]!"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="mt-6 rounded-2xl border border-[#d9eaf5] bg-[#f7fbff] p-4">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2 text-center">
              Quick Test: Sign in as Demo Role
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setForm({ email: "student@scholarmatch.com", password: "Password123!" });
                }}
                className="px-2.5 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 text-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>🎓</span> Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm({ email: "organizer@scholarmatch.com", password: "Password123!" });
                }}
                className="px-2.5 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 text-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>🏛️</span> Provider
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm({ email: "admin@scholarmatch.com", password: "Password123!" });
                }}
                className="px-2.5 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-amber-500 hover:bg-amber-50/50 text-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>🛡️</span> Administrator
              </button>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 text-xs tracking-wide text-slate-400 uppercase">
            <span className="h-px flex-1 bg-slate-200" />
            New to ScholarMatch?
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            to="/register"
            className="btn-secondary mt-4 w-full border-[#b7d8eb]! bg-[#eff8ff]! py-3 text-[#075985]! hover:border-[#7db6d7]! hover:bg-[#dff3ff]!"
          >
            Create a free account
          </Link>
        </div>
      </section>

      {/* ---------- Visual side (hidden on small screens) ---------- */}
      <section className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:flex lg:flex-col lg:justify-center">
        <img
          src={loginEducationImage}
          alt="Laptop with a global digital network in a technology workspace"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071a3a]/80 via-[#082f49]/45 to-[#0369a1]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071a3a]/60 via-transparent to-[#0ea5e9]/10" />

        {/* Soft grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        {/* Glows */}
        <div className="animate-float absolute -top-24 -left-24 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
        <div
          className="animate-float absolute -right-20 -bottom-24 h-96 w-96 rounded-full bg-blue-400/25 blur-3xl"
          style={{ animationDelay: "2.5s" }}
        />

        <div className="relative mx-auto w-full max-w-md">
          <h2 className="reveal font-display text-4xl leading-tight font-bold text-white drop-shadow-lg">
            Fund your future, one match at a time.
          </h2>
          <p className="reveal mt-4 text-lg text-white/90 drop-shadow" style={{ "--delay": "100ms" }}>
            Discover scholarships that fit who you are, then apply with confidence.
          </p>

          {/* Example scholarship card */}
          <div
            className="reveal glass mt-10 rounded-2xl p-5 text-slate-700 shadow-lift"
            style={{ "--delay": "250ms" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0369a1]">Example Foundation</p>
                <p className="font-display mt-0.5 text-lg font-bold text-slate-900">
                  Global Excellence Scholarship
                </p>
              </div>
              <span className="chip bg-[#dff3ff] text-[#075985]">Example</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip">Master&apos;s</span>
              <span className="chip">Fully funded</span>
              <span className="chip bg-[#fff4d6] text-[#9a6700]">Deadline soon</span>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs font-medium">
                <span>Match with your profile</span>
                <span className="text-[#0369a1]">92%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-[#0284c7] to-[#38bdf8]" />
              </div>
            </div>
          </div>

          {/* Highlights */}
          <ul className="mt-8 grid grid-cols-3 gap-4">
            {highlights.map((item, index) => (
              <li
                key={item.title}
                className="reveal"
                style={{ "--delay": `${400 + index * 120}ms` }}
              >
                <p className="text-sm font-bold text-white">{item.title}</p>
                <p className="mt-1 text-xs leading-5 text-[#bae6fd]">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default Login;
