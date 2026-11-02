import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import {
  ICON,
  daysLeft,
  deadlineLabel,
  formatDate,
  formatFunding,
} from "./constants";

export default function ApplyModal({ scholarship, onClose, onSubmit }) {
  const [letter, setLetter] = useState("");
  const [busy, setBusy] = useState(false);
  const textareaRef = useRef(null);

  const deadline = deadlineLabel(scholarship.deadline);
  const isClosed = daysLeft(scholarship.deadline) < 0;

  useEffect(() => {
    textareaRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || isClosed) return;

    setBusy(true);
    const ok = await onSubmit(scholarship, letter.trim());
    if (ok) {
      onClose();
    } else {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-modal-title"
        className="animate-pop max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-lift sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-brand-600 uppercase">
              Quick Application
            </span>
            <h2 id="apply-modal-title" className="mt-1 font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              {scholarship.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{scholarship.provider}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <Icon path={ICON.close} className="h-4 w-4" />
          </button>
        </div>

        {/* Snapshot */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-400 uppercase">Funding</p>
            <p className="mt-0.5 font-display text-sm font-bold text-slate-900">
              {formatFunding(scholarship)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold text-slate-400 uppercase">Deadline</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-display text-sm font-bold text-slate-900">
              <span>{formatDate(scholarship.deadline)}</span>
              <span className={`badge text-[10px] ${deadline.className}`}>{deadline.text}</span>
            </p>
          </div>
        </div>

        {isClosed && (
          <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
            This scholarship has closed and is no longer accepting new submissions.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="modal-cover-letter" className="label">
            Cover Letter / Personal Statement <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            id="modal-cover-letter"
            ref={textareaRef}
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            rows={5}
            maxLength={3000}
            disabled={isClosed}
            placeholder="Share why your academic goals, experiences, and background align with this scholarship..."
            className="input font-sans text-xs sm:text-sm"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>You can edit this later before the deadline.</span>
            <span>{letter.length} / 3000</span>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="btn-secondary flex-1 py-2.5 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || isClosed}
              className="btn-primary flex-1 py-2.5 text-xs font-bold"
            >
              {busy ? "Submitting..." : "Confirm & Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
