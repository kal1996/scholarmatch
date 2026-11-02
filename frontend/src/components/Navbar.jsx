import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { getHomePathForRole, useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  STUDENT: "Student",
  ORGANIZER: "Scholarship provider",
  ADMIN: "Administrator",
};

function navLinkClass({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-brand-50 text-brand-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;
}

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false); // user dropdown
  const [mobileOpen, setMobileOpen] = useState(false); // phone menu
  const menuRef = useRef(null);

  const dashboardPath = user ? getHomePathForRole(user.role) : "/login";

  // Close the user dropdown when clicking outside it or pressing Escape
  useEffect(() => {
    function handleClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleKey(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  function closeMenus() {
    setMenuOpen(false);
    setMobileOpen(false);
  }

  function handleLogout() {
    closeMenus();
    logout();
    navigate("/");
  }

  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0 border-b-slate-200/70">
      <div className="container-page flex items-center justify-between py-3">
        {/* Logo */}
        <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-lg font-extrabold text-white shadow-soft">
            S
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">
            Scholar<span className="text-brand-600">Match</span>
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/scholarships" className={navLinkClass}>
            Scholarships
          </NavLink>
          <NavLink to="/scholarship-providers" className={navLinkClass}>
            For Providers
          </NavLink>
          {isAuthenticated && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </nav>

        {/* Desktop right side */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-3 pl-1 transition hover:border-brand-300"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-32 truncate text-sm font-medium text-slate-700">
                  {user.name}
                </span>
                <svg
                  className={`h-4 w-4 text-slate-400 transition ${menuOpen ? "rotate-180" : ""}`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="animate-pop absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200 bg-white p-2 shadow-lift"
                >
                  <div className="border-b border-slate-100 px-3 pt-2 pb-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span className="chip mt-2">{ROLE_LABELS[user.role] || user.role}</span>
                  </div>

                  <Link
                    to={dashboardPath}
                    onClick={closeMenus}
                    role="menuitem"
                    className="mt-1 block rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
                  >
                    My dashboard
                  </Link>

                  {user.role === "ORGANIZER" && (
                    <Link
                      to="/provider/profile"
                      onClick={closeMenus}
                      role="menuitem"
                      className="block rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
                    >
                      Organization Profile
                    </Link>
                  )}

                  {user.role === "STUDENT" && (
                    <Link
                      to="/student/profile"
                      onClick={closeMenus}
                      role="menuitem"
                      className="block rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
                    >
                      My student profile
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    role="menuitem"
                    className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          className="cursor-pointer rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile panel */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-slate-200/70 bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            <NavLink to="/" end onClick={closeMenus} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/scholarships" onClick={closeMenus} className={navLinkClass}>
              Scholarships
            </NavLink>
            <NavLink to="/scholarship-providers" onClick={closeMenus} className={navLinkClass}>
              For Providers
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to={dashboardPath} onClick={closeMenus} className={navLinkClass}>
                  Dashboard
                </NavLink>
                <div className="my-2 border-t border-slate-100" />
                <p className="px-3 text-xs text-slate-500">
                  Signed in as <span className="font-semibold text-slate-700">{user.name}</span>
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link to="/login" onClick={closeMenus} className="btn-secondary flex-1">
                  Log in
                </Link>
                <Link to="/register" onClick={closeMenus} className="btn-primary flex-1">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
