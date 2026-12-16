import { useState } from "react";
import { GraduationCap } from "lucide-react";

/**
 * Resilient banner/thumbnail image with shimmer skeleton, smooth zoom-on-hover,
 * and a clean Indigo/Slate fallback when imageURL is missing or fails.
 */
export default function SmartImage({
  src,
  alt = "",
  label = "Scholarship",
  className = "",
  imgClassName = "",
  zoomOnHover = true,
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const showFallback = !src || errored;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 ${className}`}
    >
      {!showFallback ? (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200/70 via-slate-100 to-slate-200/70 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800"
            />
          )}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
              zoomOnHover ? "group-hover:scale-105" : ""
            } ${loaded ? "opacity-100" : "opacity-0"} ${imgClassName}`}
          />
        </>
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center transition-transform duration-500 ease-out ${
            zoomOnHover ? "group-hover:scale-105" : ""
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-indigo-100 backdrop-blur-xs">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="max-w-[90%] truncate text-[11px] font-semibold tracking-wide text-slate-200">
            {label}
          </span>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/15"
      />
    </div>
  );
}
