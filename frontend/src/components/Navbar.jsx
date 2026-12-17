import { useEffect, useRef, useState } from "react";
import { GraduationCap, Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getHomePathForRole, useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (/^\/(student|provider|admin)/.test(location.pathname)) return null;

  function handleLogout() {
    logout();
    setProfileOpen(false);
    navigate("/");
  }

  const dashboardPath = user ? getHomePathForRole(user.role) : "/login";

  return (
    <header className="glass sticky top-0 z-50 border-b border-sky-100/70 bg-white/78 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link to="/" className="flex items-center gap-2.5" aria-label="ScholarMatch home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-md shadow-sky-200/60">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">ScholarMatch</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <a href="/#how-it-works" className="text-sm font-semibold text-slate-600 transition hover:text-sky-600">How It Works</a>
          <a href="/#featured" className="text-sm font-semibold text-slate-600 transition hover:text-sky-600">Featured Scholarships</a>
          <a href="/#for-universities" className="text-sm font-semibold text-slate-600 transition hover:text-sky-600">For Universities</a>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <div className="relative" ref={profileRef}>
              <button type="button" onClick={() => setProfileOpen((open) => !open)} className="flex h-10 items-center gap-2 rounded-xl border border-sky-100 bg-white px-2 pr-3 text-sm font-bold text-slate-700 shadow-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 text-xs text-sky-700">{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
                <span className="max-w-24 truncate">{user?.name || "Account"}</span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-sky-100 bg-white p-2 shadow-xl">
                  <div className="border-b border-sky-100 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <Link to={dashboardPath} onClick={() => setProfileOpen(false)} className="mt-1 block rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-sky-50 hover:text-sky-700">My Dashboard</Link>
                  <button type="button" onClick={handleLogout} className="block w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">Log out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="h-10 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:text-sky-600">Log In</Link>
              <Link to="/register" className="h-10 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-500 to-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-200/60 transition hover:-translate-y-0.5 hover:from-sky-500 hover:to-blue-600">Get Started</Link>
            </>
          )}
        </div>

        <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation" className="rounded-xl p-2 text-slate-600 hover:bg-sky-50 md:hidden">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-sky-100 bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <a href="/#how-it-works" className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-sky-50">How It Works</a>
            <a href="/#featured" className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-sky-50">Featured Scholarships</a>
            <a href="/#for-universities" className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-sky-50">For Universities</a>
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath} className="mt-2 rounded-xl bg-sky-50 px-3 py-3 text-sm font-bold text-sky-700">My Dashboard</Link>
                <button type="button" onClick={handleLogout} className="rounded-xl px-3 py-3 text-left text-sm font-bold text-red-600">Log out</button>
              </>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-xl border border-sky-100 px-4 py-3 text-center text-sm font-bold text-slate-700">Log In</Link>
                <Link to="/register" className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-3 text-center text-sm font-bold text-white">Get Started</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
