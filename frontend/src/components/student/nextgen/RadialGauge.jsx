import { useId } from "react";

/**
 * Animated SVG radial progress ring using Tailwind stroke classes for clean Light/Dark theming.
 */
export default function RadialGauge({
  value = 0,
  size = 92,
  strokeWidth = 7,
  trackClass = "stroke-teal-100 dark:stroke-teal-950/70",
  progressClass = "stroke-teal-600 dark:stroke-teal-400",
  sublabel = "Match",
  className = "",
}) {
  const gradientId = useId().replace(/:/g, "");
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${clamped}% ${sublabel}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClass}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          stroke={`url(#${gradientId})`}
          className={`${progressClass} transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none`}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span
          className="font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-slate-50"
          style={{
            fontSize: size >= 100 ? "1.35rem" : size >= 80 ? "1.1rem" : "0.875rem",
          }}
        >
          {clamped}%
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
