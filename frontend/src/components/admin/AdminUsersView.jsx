import { useEffect, useRef, useState } from "react";
import {
  AdminIcon,
  closeDialogAnimated,
  formatDate,
  getErrorMessage,
  isPointerOutsideDialog,
} from "./adminConstants";
import api from "../../api";

function CreateRecommenderForm({ saving, setSaving, onClose, onCreate }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onCreate(form);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not create recommender account."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1
            id="admin-create-recommender-title"
            className="text-lg font-bold text-[#0F172A]"
          >
            Create Recommender Account
          </h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Provide a temporary password of at least 8 characters.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Close dialog"
          className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
        >
          <AdminIcon name="close" className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#EF4444]"
        >
          {error}
        </p>
      )}

      <label className="block text-xs font-semibold text-[#0F172A]">
        Full Name
        <input
          required
          autoFocus
          minLength={2}
          name="name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </label>
      <label className="block text-xs font-semibold text-[#0F172A]">
        Email Address
        <input
          required
          type="email"
          name="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </label>
      <label className="block text-xs font-semibold text-[#0F172A]">
        Temporary Password
        <input
          required
          minLength={8}
          type="password"
          name="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </label>

      <div className="flex flex-col-reverse gap-2.5 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E3A8A] disabled:opacity-50 transition cursor-pointer"
        >
          {saving ? "Creating..." : "Create Account"}
        </button>
      </div>
    </form>
  );
}

function CreateRecommenderDialog({ isOpen, onClose, onCreate }) {
  const dialogRef = useRef(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      closeDialogAnimated(dialog);
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let pressedOutside = false;

    function handleCancel(event) {
      event.preventDefault();
      if (!saving) requestClose();
    }

    function handlePointerDown(event) {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isPointerOutsideDialog(event, dialog);
      }
    }

    function handlePointerUp(event) {
      if (
        !("closedBy" in HTMLDialogElement.prototype) &&
        !saving &&
        pressedOutside &&
        isPointerOutsideDialog(event, dialog)
      ) {
        requestClose();
      }
      pressedOutside = false;
    }

    function handleClose() {
      if (isOpen) onClose();
    }

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    dialog.addEventListener("close", handleClose);

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
      dialog.removeEventListener("close", handleClose);
    };
  });

  async function requestClose() {
    if (saving) return;
    await closeDialogAnimated(dialogRef.current);
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      closedby={saving ? "none" : "any"}
      aria-labelledby="admin-create-recommender-title"
      className="admin-modal"
    >
      {isOpen && (
        <CreateRecommenderForm
          key="create-recommender-form"
          saving={saving}
          setSaving={setSaving}
          onClose={requestClose}
          onCreate={async (form) => {
            await onCreate(form);
            await closeDialogAnimated(dialogRef.current);
            onClose();
          }}
        />
      )}
    </dialog>
  );
}

export default function AdminUsersView({
  initialRole = "students",
  students,
  providers,
  search,
  onSelectSubTab,
  onToggleAccount,
  onVerifyProvider,
}) {
  const [providerFilter, setProviderFilter] = useState("PENDING");
  const [localSearch, setLocalSearch] = useState("");
  const [viewingProvider, setViewingProvider] = useState(null);
  const [documentUrl, setDocumentUrl] = useState("");
  const [documentError, setDocumentError] = useState("");
  const [documentLoading, setDocumentLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (documentUrl) URL.revokeObjectURL(documentUrl);
    };
  }, [documentUrl]);

  async function handleViewVerificationDocument(provider) {
    if (/^https?:\/\//i.test(provider.verificationDocUrl || "")) {
      window.open(provider.verificationDocUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setViewingProvider(provider);
    setDocumentUrl("");
    setDocumentError("");
    setDocumentLoading(true);
    try {
      const response = await api.get(
        `/admin/providers/${provider.id}/verification-document`,
        { responseType: "blob" }
      );
      setDocumentUrl(URL.createObjectURL(response.data));
    } catch (requestError) {
      setDocumentError(getErrorMessage(requestError, "Could not load the verification document."));
    } finally {
      setDocumentLoading(false);
    }
  }

  const activeSubTab = ["students", "providers"].includes(initialRole)
    ? initialRole
    : "students";
  const query = (localSearch || search).trim().toLowerCase();

  const filteredStudents = students.filter((account) =>
    [account.name, account.email, account.profile?.university, account.profile?.major].some(
      (value) => String(value || "").toLowerCase().includes(query)
    )
  );

  const filteredProviders = providers.filter((provider) => {
    const status = provider.verificationStatus || "PENDING";
    return (
      (providerFilter === "ALL" || status === providerFilter) &&
      [provider.organizationName, provider.user?.name, provider.user?.email, provider.country].some(
        (value) => String(value || "").toLowerCase().includes(query)
      )
    );
  });

  const pendingProviderCount = providers.filter(
    (p) => (p.verificationStatus || "PENDING") === "PENDING"
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="User account types">
          {[
            { id: "students", label: "Students", count: students.length },
            {
              id: "providers",
              label: "Providers",
              count: providers.length,
              badge: pendingProviderCount,
            },
          ].map((tab) => {
            const selected = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectSubTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  selected
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "bg-[#F8FAFC] text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    selected
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#0F172A] border border-[#E2E8F0]"
                  }`}
                >
                  {tab.count}
                </span>
                {tab.badge > 0 && (
                  <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                    {tab.badge} pending
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative min-w-[220px] flex-1 sm:flex-initial">
            <AdminIcon
              name="search"
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]"
            />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={`Search ${activeSubTab}...`}
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </label>
          {activeSubTab === "providers" && (
            <select
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              aria-label="Filter providers by verification status"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>
          )}
        </div>
      </div>

      {activeSubTab === "providers" ? (
        <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Provider verification accounts"
            className="admin-table-wrapper"
          >
            <table
              className="admin-table w-full text-left text-sm"
              style={{
                "--label-2": '"Contact"',
                "--label-3": '"Country"',
                "--label-4": '"Status"',
                "--label-5": '"Verification"',
              }}
            >
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="bg-[#F8FAFC] px-5 py-3.5">Organization</th>
                  <th className="bg-[#F8FAFC] px-4 py-3.5">Contact</th>
                  <th className="bg-[#F8FAFC] px-4 py-3.5">Country</th>
                  <th className="bg-[#F8FAFC] px-4 py-3.5">Status</th>
                  <th className="bg-[#F8FAFC] px-5 py-3.5 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
                {filteredProviders.map((provider) => {
                  const status = provider.verificationStatus || "PENDING";
                  const badge =
                    status === "VERIFIED"
                      ? "bg-emerald-50 text-[#10B981] border-emerald-200"
                      : status === "REJECTED"
                      ? "bg-red-50 text-[#EF4444] border-red-200"
                      : "bg-blue-50 text-[#2563EB] border-blue-200";
                  return (
                    <tr key={provider.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <th scope="row" className="px-5 py-3.5">
                        <p className="font-semibold text-[#0F172A]">{provider.organizationName}</p>
                        <p className="mt-0.5 text-xs text-[#64748B] break-all">
                          {provider.website || "Website not provided"}
                        </p>
                      </th>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#0F172A]">{provider.user?.name}</p>
                        <p className="mt-0.5 text-xs text-[#64748B] break-all">
                          {provider.user?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[#64748B]">{provider.country || "—"}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge}`}
                        >
                          {status}
                        </span>
                        <div className="mt-2">
                          {provider.verificationDocUrl ? (
                            <button
                              type="button"
                              onClick={() => handleViewVerificationDocument(provider)}
                              className="text-xs font-semibold text-[#2563EB] hover:text-[#1E3A8A] hover:underline"
                            >
                              View submitted document
                            </button>
                          ) : (
                            <span className="text-xs text-[#64748B]">Document not submitted</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onVerifyProvider(provider, "VERIFIED")}
                            disabled={status === "VERIFIED" || !provider.verificationDocUrl}
                            title={!provider.verificationDocUrl ? "The provider must submit an accreditation or license document first." : undefined}
                            className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#10B981] hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                          >
                            Verify
                          </button>
                          <button
                            type="button"
                            onClick={() => onVerifyProvider(provider, "REJECTED")}
                            disabled={status === "REJECTED"}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#EF4444] hover:bg-red-100 disabled:opacity-40 transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProviders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-[#64748B]">
                      No provider accounts match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          <div
            tabIndex={0}
            role="region"
            aria-label="Student accounts"
            className="admin-table-wrapper"
          >
            <table
              className="admin-table w-full text-left text-sm"
              style={{
                "--label-2": '"University"',
                "--label-3": '"Joined"',
                "--label-4": '"Status"',
                "--label-5": '"Action"',
              }}
            >
              <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="bg-[#F8FAFC] px-5 py-3.5">Account</th>
                  {activeSubTab === "students" && (
                    <th className="bg-[#F8FAFC] px-4 py-3.5">University</th>
                  )}
                  <th className="bg-[#F8FAFC] px-4 py-3.5">Joined</th>
                  <th className="bg-[#F8FAFC] px-4 py-3.5">Status</th>
                  <th className="bg-[#F8FAFC] px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
                {filteredStudents.map((account) => (
                    <tr key={account.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <th scope="row" className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#1E3A8A]">
                            {account.name?.charAt(0)?.toUpperCase() || "U"}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0F172A]">{account.name}</p>
                            <p className="text-xs text-[#64748B] break-all">{account.email}</p>
                          </div>
                        </div>
                      </th>
                      {activeSubTab === "students" && (
                        <td className="px-4 py-3.5 text-xs sm:text-sm text-[#64748B]">
                          {account.profile?.university || "Not provided"}
                        </td>
                      )}
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs sm:text-sm text-[#64748B]">
                        {formatDate(account.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            account.isActive
                              ? "border-emerald-200 bg-emerald-50 text-[#10B981]"
                              : "border-slate-200 bg-slate-100 text-[#64748B]"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {account.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onToggleAccount(account)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            account.isActive
                              ? "text-[#EF4444] hover:bg-red-50"
                              : "text-[#10B981] hover:bg-emerald-50"
                          }`}
                        >
                          {account.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-[#64748B]"
                    >
                      No accounts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {viewingProvider && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Verification document for ${viewingProvider.organizationName}`}
          onClick={() => {
            setViewingProvider(null);
            setDocumentUrl("");
          }}
        >
          <div
            className="flex h-[min(88vh,900px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-[#0F172A]">
                  {viewingProvider.organizationName} — Verification Document
                </h2>
                <p className="truncate text-xs text-[#64748B]">
                  {viewingProvider.verificationDocFileName || "Accreditation or license"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setViewingProvider(null);
                  setDocumentUrl("");
                }}
                aria-label="Close document preview"
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#64748B] hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            {documentLoading ? (
              <div className="flex flex-1 items-center justify-center text-sm text-[#64748B]">
                Loading document…
              </div>
            ) : documentError ? (
              <div role="alert" className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {documentError}
              </div>
            ) : documentUrl ? (
              viewingProvider.verificationDocMimeType?.startsWith("image/") ? (
                <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-100 p-4">
                  <img src={documentUrl} alt="Provider verification document" className="max-h-full max-w-full object-contain" />
                </div>
              ) : (
                <iframe title="Provider verification document" src={documentUrl} className="h-full w-full flex-1" />
              )
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
