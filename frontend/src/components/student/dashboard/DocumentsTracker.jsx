import { useEffect, useState } from "react";
import Icon from "./Icon";
import { DEFAULT_DOCUMENTS, ICON } from "./constants";

const STATUS_CONFIG = {
  ready: {
    label: "Ready",
    badge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    icon: ICON.check,
    next: "in_progress",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-amber-50 text-amber-700 border border-amber-200",
    icon: ICON.clock,
    next: "missing",
  },
  missing: {
    label: "Not Started",
    badge: "bg-slate-100 text-slate-500 border border-slate-200",
    icon: ICON.close,
    next: "ready",
  },
};

export default function DocumentsTracker({ userId, documentsRef }) {
  const storageKey = `scholar_documents_${userId || "default"}`;

  const [docs, setDocs] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : DEFAULT_DOCUMENTS;
    } catch {
      return DEFAULT_DOCUMENTS;
    }
  });

  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(docs));
    } catch {
      // storage unavailable
    }
  }, [docs, storageKey]);

  function cycleStatus(id) {
    setDocs((current) =>
      current.map((item) => {
        if (item.id === id) {
          const nextStatus = STATUS_CONFIG[item.status]?.next || "ready";
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  }

  function startEditNote(item) {
    setEditingId(item.id);
    setNoteDraft(item.note || "");
  }

  function saveNote(id) {
    setDocs((current) =>
      current.map((item) => (item.id === id ? { ...item, note: noteDraft.trim() } : item))
    );
    setEditingId(null);
  }

  const readyCount = docs.filter((d) => d.status === "ready").length;
  const progressPercent = Math.round((readyCount / docs.length) * 100);

  return (
    <section
      ref={documentsRef}
      className="reveal card scroll-mt-24"
      style={{ "--delay": "220ms" }}
      aria-label="Application Document Checklist"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Icon path={ICON.folder} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Application Materials</h2>
            <p className="text-xs text-slate-500">
              Track readiness of documents needed for applications
            </p>
          </div>
        </div>

        <span className="rounded-full bg-brand-50 px-3 py-1 font-display text-xs font-bold text-brand-700">
          {readyCount} of {docs.length} Ready ({progressPercent}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ul className="space-y-2">
        {docs.map((doc) => {
          const cfg = STATUS_CONFIG[doc.status] || STATUS_CONFIG.missing;
          const isEditing = editingId === doc.id;

          return (
            <li
              key={doc.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all hover:border-slate-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-xs text-slate-900 sm:text-sm">{doc.name}</p>
                    <button
                      type="button"
                      onClick={() => cycleStatus(doc.id)}
                      className={`badge cursor-pointer ${cfg.badge} transition hover:opacity-80`}
                      title="Click to toggle document status"
                    >
                      <Icon path={cfg.icon} className="h-3 w-3" />
                      {cfg.label}
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add a preparation note..."
                        className="input py-1 text-xs"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => saveNote(doc.id)}
                        className="btn-primary px-3 py-1 text-xs"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="btn-secondary px-2.5 py-1 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span>{doc.note || "No notes added"}</span>
                      <button
                        type="button"
                        onClick={() => startEditNote(doc)}
                        className="cursor-pointer text-[11px] font-semibold text-brand-600 hover:underline"
                      >
                        Edit note
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
