import { useEffect, useRef } from "react";
import { AdminIcon } from "./adminConstants";

/**
 * Top-layer popover="manual" toast notification stack with focus-safe auto-dismiss
 * and accessible screen-reader announcements.
 */
export default function AdminToastStack({
  toasts,
  onDismiss,
  onPauseTimer,
  onResumeTimer,
  suppressTopLayer = false,
}) {
  const regionRef = useRef(null);
  const dismissRefs = useRef(new Map());
  const previousFocusRef = useRef(null);
  const lastAnnouncedIdRef = useRef(null);

  const supportsPopover =
    typeof HTMLElement !== "undefined" &&
    Object.hasOwn(HTMLElement.prototype, "popover");

  useEffect(() => {
    const region = regionRef.current;
    if (!region || !supportsPopover) return;

    if (toasts.length > 0 && !suppressTopLayer) {
      if (!region.matches(":popover-open")) {
        try {
          region.showPopover();
        } catch {
          // Ignore if already open or detached
        }
      }
    } else if (region.matches(":popover-open")) {
      try {
        region.hidePopover();
      } catch {
        // Ignore
      }
    }
  }, [toasts.length, suppressTopLayer, supportsPopover]);

  useEffect(() => {
    if (toasts.length === 0 || suppressTopLayer) return;
    const latest = toasts[toasts.length - 1];
    if (!latest || latest.id === lastAnnouncedIdRef.current) return;
    lastAnnouncedIdRef.current = latest.id;

    if (typeof navigator !== "undefined" && typeof navigator.ariaNotify === "function") {
      navigator.ariaNotify(latest.message);
    }
  }, [toasts, suppressTopLayer]);

  function handleDismiss(toastId, index) {
    const remaining = toasts.filter((t) => t.id !== toastId);
    const activeWasInside = regionRef.current?.contains(document.activeElement);
    onDismiss(toastId);

    if (activeWasInside) {
      requestAnimationFrame(() => {
        if (remaining.length > 0) {
          const nextToast = remaining[Math.min(index, remaining.length - 1)];
          dismissRefs.current.get(nextToast.id)?.focus();
        } else if (previousFocusRef.current instanceof HTMLElement) {
          previousFocusRef.current.focus();
        }
      });
    }
  }

  function handleFocusCapture() {
    if (!regionRef.current?.contains(document.activeElement)) return;
    if (!previousFocusRef.current && document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
  }

  const latestMessage = toasts.length > 0 && !suppressTopLayer ? toasts[toasts.length - 1].message : "";

  return (
    <>
      <p className="sr-only">Notifications</p>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {latestMessage}
      </div>

      <div
        ref={regionRef}
        popover={supportsPopover ? "manual" : undefined}
        role="region"
        aria-label="Notifications"
        onFocusCapture={handleFocusCapture}
        className={
          supportsPopover
            ? "admin-toast-region"
            : `fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100dvw-2rem))] flex-col gap-2.5 ${
                toasts.length === 0 || suppressTopLayer ? "hidden" : ""
              }`
        }
      >
        {toasts.map((toast, index) => {
          const isError = toast.type === "error";
          return (
            <div
              key={toast.id}
              onMouseEnter={() => onPauseTimer?.(toast.id)}
              onMouseLeave={() => onResumeTimer?.(toast.id)}
              onFocus={() => onPauseTimer?.(toast.id)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  onResumeTimer?.(toast.id);
                }
              }}
              className={`flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg transition-all ${
                isError
                  ? "border-red-200 ring-1 ring-red-100"
                  : "border-emerald-200 ring-1 ring-emerald-100"
              }`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                  isError
                    ? "bg-red-50 text-[#EF4444]"
                    : "bg-emerald-50 text-[#10B981]"
                }`}
              >
                <AdminIcon name={isError ? "alert" : "checkCircle"} className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#0F172A]">
                  {isError ? "Action could not be completed" : "Success"}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#64748B] break-words">
                  {toast.message}
                </p>
              </div>
              <button
                ref={(el) => {
                  if (el) dismissRefs.current.set(toast.id, el);
                  else dismissRefs.current.delete(toast.id);
                }}
                type="button"
                onClick={() => handleDismiss(toast.id, index)}
                aria-label="Close notification"
                className="shrink-0 rounded-lg p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
              >
                <AdminIcon name="close" className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
