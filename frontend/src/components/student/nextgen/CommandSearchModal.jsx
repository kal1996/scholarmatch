import { useEffect, useMemo, useRef } from "react";
import { ArrowRight, Globe2, GraduationCap, Search, Sparkles, Wallet, X } from "lucide-react";
import { attachBackdropLightDismiss, closeDialogWithAnimation } from "./dialogUtils";
import { formatScholarshipFunding, getDeadlineBadge, isFullFunding } from "./mockStudentData";

const QUICK_PRESETS = [
  { label: "Full Funding", query: "Full Funding", icon: Wallet },
  { label: "Ethiopia", query: "Ethiopia", icon: Globe2 },
  { label: "Germany", query: "Germany", icon: Globe2 },
  { label: "Computer Science", query: "Computer Science", icon: GraduationCap },
];

export default function CommandSearchModal({
  open,
  scholarships = [],
  matchScoreMap = new Map(),
  searchValue = "",
  onSearchChange,
  onSelectScholarship,
  onClose,
}) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const query = searchValue;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      closeDialogWithAnimation(dialog);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event) => {
      event.preventDefault();
      closeDialogWithAnimation(dialog, onClose);
    };
    dialog.addEventListener("cancel", handleCancel);
    const detachOutside = attachBackdropLightDismiss(dialog, () =>
      closeDialogWithAnimation(dialog, onClose)
    );

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      detachOutside();
    };
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = scholarships.filter((s) => s.isActive !== false);
    if (!q) {
      return [...list]
        .sort((a, b) => (matchScoreMap.get(b.id) || 0) - (matchScoreMap.get(a.id) || 0))
        .slice(0, 6);
    }

    return list
      .filter((s) => {
        if (q === "full funding" || q === "full") {
          return isFullFunding(s);
        }
        return [s.title, s.provider, s.country, s.fieldOfStudy, s.degreeLevel, s.description]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q));
      })
      .sort((a, b) => (matchScoreMap.get(b.id) || 0) - (matchScoreMap.get(a.id) || 0))
      .slice(0, 8);
  }, [scholarships, query, matchScoreMap]);

  function handleApplyFilter() {
    onSearchChange(query.trim());
    closeDialogWithAnimation(dialogRef.current, onClose);
  }

  function handlePickScholarship(scholarship) {
    closeDialogWithAnimation(dialogRef.current, () => {
      onClose();
      onSelectScholarship(scholarship);
    });
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="command-search-title"
      className="scholar-command"
    >
      <div className="overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white shadow-[0_24px_60px_-16px_rgba(28,25,23,0.28)]">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#E7E5E4] bg-[#F9F8F6]/70 px-4 py-3.5 sm:px-5">
          <Search className="h-4.5 w-4.5 shrink-0 text-[#047857]" aria-hidden="true" />
          <label htmlFor="command-palette-input" id="command-search-title" className="sr-only">
            Filter scholarships by country, major, or funding
          </label>
          <input
            ref={inputRef}
            id="command-palette-input"
            type="search"
            value={query}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyFilter();
              }
            }}
            placeholder="Search country (Germany, Ethiopia), major (Computer Science), or Full Funding..."
            className="w-full bg-transparent text-sm font-medium text-[#1C1917] placeholder:text-[#57534E]/70 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                inputRef.current?.focus();
              }}
              className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold text-[#57534E] hover:bg-[#E7E5E4]/60 hover:text-[#1C1917]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => closeDialogWithAnimation(dialogRef.current, onClose)}
            aria-label="Close command search"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#57534E] transition hover:bg-[#E7E5E4]/70 hover:text-[#1C1917]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Filter Presets */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E7E5E4]/70 px-4 py-2.5 sm:px-5">
          <span className="mr-1 text-[10px] font-bold tracking-wider text-[#57534E] uppercase">
            Quick Filter:
          </span>
          {QUICK_PRESETS.map((preset) => {
            const PresetIcon = preset.icon;
            const active = query.toLowerCase() === preset.query.toLowerCase();
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  const next = active ? "" : preset.query;
                  onSearchChange(next);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-[#064E3B] bg-[#064E3B] text-white"
                    : "border-[#E7E5E4] bg-[#F9F8F6] text-[#57534E] hover:border-[#10B981]/50 hover:text-[#064E3B]"
                }`}
              >
                <PresetIcon className="h-3 w-3" aria-hidden="true" />
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Matching Scholarships */}
        <div className="max-h-[52dvh] overflow-y-auto p-2.5 sm:p-3">
          {results.length === 0 ? (
            <div className="py-10 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[#57534E]/50" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold text-[#1C1917]">No matching scholarships</p>
              <p className="mt-0.5 text-xs text-[#57534E]">
                Try searching a broader country, degree level, or clear the query.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((s) => {
                const score = matchScoreMap.get(s.id);
                const dBadge = getDeadlineBadge(s.deadline);
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => handlePickScholarship(s)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition hover:bg-[#F9F8F6]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-bold text-[#1C1917] group-hover:text-[#064E3B]">
                            {s.title}
                          </span>
                          {score !== undefined && (
                            <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-extrabold text-[#064E3B] tabular-nums">
                              {score}% Match
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#57534E]">
                          {s.provider} · {s.country || "Global"} · {formatScholarshipFunding(s)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`hidden rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline-block ${
                            dBadge.urgent
                              ? "bg-amber-50 text-[#D97706]"
                              : "bg-[#F9F8F6] text-[#57534E]"
                          }`}
                        >
                          {dBadge.text}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[#57534E] transition-transform group-hover:translate-x-0.5 group-hover:text-[#064E3B]"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E7E5E4] bg-[#F9F8F6] px-4 py-2.5 text-[11px] text-[#57534E] sm:px-5">
          <span>
            Showing <strong className="text-[#1C1917]">{results.length}</strong> instant results
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline">Press Enter to filter feed</span>
            <button
              type="button"
              onClick={handleApplyFilter}
              className="cursor-pointer rounded-full bg-[#064E3B] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#047857]"
            >
              Filter Feed
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
