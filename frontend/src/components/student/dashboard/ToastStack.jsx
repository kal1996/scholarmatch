import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export default function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        const isSuccess = toast.type === "success";
        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-pop pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 text-xs font-medium shadow-[0_16px_36px_-10px_rgba(28,25,23,0.18)] backdrop-blur-md sm:text-sm ${
              isError
                ? "border-red-200 bg-red-50/95 text-red-900"
                : isSuccess
                  ? "border-[#10B981]/40 bg-white/95 text-[#1C1917]"
                  : "border-[#E7E5E4] bg-white/95 text-[#1C1917]"
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {isError ? (
                <AlertCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
              ) : isSuccess ? (
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 text-[#047857]" aria-hidden="true" />
              )}
            </span>

            <p className="min-w-0 flex-1 text-xs leading-relaxed font-semibold">
              {toast.message}
            </p>

            {toast.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  onDismiss(toast.id);
                }}
                className="cursor-pointer text-xs font-extrabold text-[#064E3B] hover:text-[#047857] hover:underline"
              >
                {toast.actionLabel}
              </button>
            )}

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss message"
              className="cursor-pointer rounded-full p-0.5 text-[#57534E] transition hover:bg-[#F9F8F6] hover:text-[#1C1917]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
