import Icon from "./Icon";
import { ICON } from "./constants";

export default function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`animate-pop pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 text-xs font-medium shadow-lift sm:text-sm ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-slate-200 bg-white text-slate-800"
          }`}
        >
          <p className="min-w-0 flex-1 leading-relaxed">{toast.message}</p>

          {toast.actionLabel && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                onDismiss(toast.id);
              }}
              className="cursor-pointer font-bold text-brand-600 hover:text-brand-800 hover:underline"
            >
              {toast.actionLabel}
            </button>
          )}

          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss message"
            className="cursor-pointer text-slate-400 hover:text-slate-600"
          >
            <Icon path={ICON.close} className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
