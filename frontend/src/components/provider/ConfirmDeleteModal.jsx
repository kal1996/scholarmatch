export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  scholarship,
  onConfirm,
  loading = false,
}) {
  if (!isOpen || !scholarship) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-lift border border-slate-200 animate-pop p-6">
        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </div>

        <h3 className="text-lg font-bold text-slate-900 text-center">
          Delete or Deactivate Listing?
        </h3>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 text-center leading-relaxed">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900">
            "{scholarship.title}"
          </span>
          ? If student applications exist, the listing will be safely deactivated to preserve their application records.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="btn-secondary text-xs px-4 py-2.5"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onConfirm(scholarship)}
            className="btn-primary bg-red-600 hover:bg-red-700 text-white text-xs px-4 py-2.5"
          >
            {loading ? "Processing..." : "Confirm Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
