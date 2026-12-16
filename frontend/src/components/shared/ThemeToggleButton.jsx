import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

function getSystemDark() {
  return Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
}

function getStoredScheme() {
  try {
    const val = localStorage.getItem("color-scheme");
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function applyScheme(storedScheme, isDark) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", storedScheme || "light dark");
  }
  document.documentElement.classList.toggle("dark", isDark);
}

export default function ThemeToggleButton({ className = "" }) {
  const [stored, setStored] = useState(getStoredScheme);
  const [systemDark, setSystemDark] = useState(getSystemDark);

  const isDark = stored ? stored === "dark" : systemDark;

  useEffect(() => {
    applyScheme(stored, isDark);
  }, [stored, isDark]);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const handleMediaChange = (event) => setSystemDark(event.matches);
    const handleStorage = (event) => {
      if (event.key === "color-scheme") {
        setStored(event.newValue === "light" || event.newValue === "dark" ? event.newValue : null);
      }
    };

    media?.addEventListener?.("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      media?.removeEventListener?.("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function handleToggle() {
    const target = isDark ? "light" : "dark";
    const sysPref = getSystemDark() ? "dark" : "light";

    if (target === sysPref) {
      try {
        localStorage.removeItem("color-scheme");
      } catch {
        // ignore storage errors
      }
      setStored(null);
    } else {
      try {
        localStorage.setItem("color-scheme", target);
      } catch {
        // ignore storage errors
      }
      setStored(target);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 shadow-2xs transition-all hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:text-indigo-400 ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span className="hidden xl:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
          <span className="hidden xl:inline">Dark</span>
        </>
      )}
    </button>
  );
}
