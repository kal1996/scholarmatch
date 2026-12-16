import { useEffect, useId, useRef, useState } from "react";
import { BarChart3, Check, Sparkles } from "lucide-react";

/**
 * Interactive Match Badge that reveals a mini bar-chart comparison on hover, focus, or click.
 * Stops card click propagation so inspecting the breakdown never unexpectedly triggers navigation.
 */
export default function MatchBreakdownPopover({
  breakdown,
  align = "left",
  compact = false,
}) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const containerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const popoverId = useId();

  const open = pinned || hovered;
  const score = breakdown?.score ?? 85;
  const highMatch = score >= 90;

  useEffect(() => {
    if (!pinned) return;

    function handleOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setPinned(false);
      }
    }
    function handleKey(event) {
      if (event.key === "Escape") {
        setPinned(false);
        setHovered(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [pinned]);

  function handleMouseEnter() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setHovered(true);
  }

  function handleMouseLeave() {
    closeTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, 120);
  }

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={(e) => {
          e.stopPropagation();
          setPinned((prev) => !prev);
        }}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border font-extrabold tabular-nums transition-all duration-200 ${
          compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1 text-xs"
        } ${
          highMatch
            ? "border-[#10B981]/40 bg-[#D1FAE5] text-[#064E3B] hover:border-[#047857]"
            : "border-[#E7E5E4] bg-[#F9F8F6] text-[#1C1917] hover:border-[#10B981]/60"
        }`}
        title="Inspect match score breakdown"
      >
        <Sparkles
          className={`h-3 w-3 ${highMatch ? "text-[#047857]" : "text-[#10B981]"}`}
          aria-hidden="true"
        />
        <span>{score}% Match</span>
        <BarChart3 className="h-3 w-3 opacity-60" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={popoverId}
          role="region"
          aria-label="Match criteria breakdown"
          className={`animate-pop absolute top-full z-30 mt-2 w-64 rounded-2xl border border-[#E7E5E4] bg-white p-3.5 text-left shadow-[0_20px_44px_-12px_rgba(28,25,23,0.22)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#E7E5E4]/80 pb-2">
            <span className="text-[11px] font-extrabold tracking-wide text-[#064E3B] uppercase">
              Profile vs. Criteria
            </span>
            <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-extrabold text-[#064E3B] tabular-nums">
              {score}% Fit
            </span>
          </div>

          <div className="mt-2.5 space-y-2.5">
            {(breakdown?.criteria || []).map((item) => (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="flex items-center gap-1 font-bold text-[#1C1917]">
                    {item.matched && (
                      <Check className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                    )}
                    {item.label}
                  </span>
                  <span className="max-w-[125px] truncate text-[10px] font-semibold text-[#57534E]">
                    {item.detail}
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F9F8F6] ring-1 ring-[#E7E5E4]/60">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.score >= 85
                        ? "bg-[#10B981]"
                        : item.score >= 70
                          ? "bg-[#047857]"
                          : "bg-[#D97706]"
                    }`}
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
