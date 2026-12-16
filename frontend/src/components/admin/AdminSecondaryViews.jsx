import { useEffect, useRef, useState } from "react";
import api from "../../api";
import {
  AdminIcon,
  closeDialogAnimated,
  formatDate,
  getErrorMessage,
  isPointerOutsideDialog,
} from "./adminConstants";

export function PublicationRequestsView({ requests, onReview }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="border-b border-[#E2E8F0] px-5 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
          Pending Publication Requests
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
          Provider-submitted listings remain hidden from students until approved.
        </p>
      </div>
      <div className="divide-y divide-[#E2E8F0]">
        {requests.map((request) => (
          <article
            key={request.id}
            className="flex flex-col gap-4 p-5 hover:bg-[#F8FAFC] transition sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <h3 className="text-base font-bold text-[#0F172A]">{request.title}</h3>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#64748B]">
                {request.provider} · {request.organizer?.organizationName || "No linked organization"}
              </p>
              <p className="mt-1.5 line-clamp-2 max-w-3xl text-sm leading-relaxed text-[#64748B]">
                {request.description}
              </p>
              <p className="mt-1.5 text-xs text-[#64748B]">
                Deadline: {formatDate(request.deadline)}
              </p>
            </div>
            <div className="flex shrink-0 gap-2.5">
              <button
                type="button"
                onClick={() => onReview(request, "REJECTED")}
                className="rounded-xl border border-red-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#EF4444] hover:bg-red-50 transition cursor-pointer"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => onReview(request, "APPROVED")}
                className="rounded-xl bg-[#10B981] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-600 shadow-xs transition cursor-pointer"
              >
                Approve
              </button>
            </div>
          </article>
        ))}
        {!requests.length && (
          <p className="px-5 py-12 text-center text-sm text-[#64748B]">
            No publication requests need review.
          </p>
        )}
      </div>
    </section>
  );
}

export function ApplicationsView({ applications, search, onStatusChange, savingApplication }) {
  const statuses = ["PENDING", "UNDER_REVIEW", "ACCEPTED", "REJECTED", "WITHDRAWN"];
  const query = search.trim().toLowerCase();
  const results = applications.filter((application) =>
    [
      application.user?.name,
      application.user?.email,
      application.scholarship?.title,
      application.status,
    ].some((value) => String(value || "").toLowerCase().includes(query))
  );

  return (
    <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="border-b border-[#E2E8F0] px-5 py-4">
        <h2 id="admin-applications-table-title" className="text-base sm:text-lg font-bold text-[#0F172A]">
          Applications
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
          {results.length} applications across platform listings
        </p>
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="admin-applications-table-title"
        className="admin-table-wrapper"
      >
        <table
          className="admin-table w-full text-left text-sm"
          style={{
            "--label-2": '"Scholarship"',
            "--label-3": '"Applied"',
            "--label-4": '"Status"',
            "--label-5": '"Update status"',
          }}
        >
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            <tr>
              <th className="bg-[#F8FAFC] px-5 py-3.5">Applicant</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Scholarship</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Applied</th>
              <th className="bg-[#F8FAFC] px-4 py-3.5">Status</th>
              <th className="bg-[#F8FAFC] px-5 py-3.5">Update Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
            {results.map((application) => {
              const badge =
                application.status === "ACCEPTED"
                  ? "border-emerald-200 bg-emerald-50 text-[#10B981]"
                  : application.status === "REJECTED"
                  ? "border-red-200 bg-red-50 text-[#EF4444]"
                  : application.status === "UNDER_REVIEW"
                  ? "border-blue-200 bg-blue-50 text-[#2563EB]"
                  : "border-slate-200 bg-slate-100 text-[#64748B]";
              return (
                <tr key={application.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <th scope="row" className="px-5 py-3.5">
                    <p className="font-semibold text-[#0F172A]">
                      {application.user?.name || "Student"}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B] break-all">
                      {application.user?.email}
                    </p>
                  </th>
                  <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                    {application.scholarship?.title || "Scholarship"}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-[#64748B]">
                    {formatDate(application.appliedAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge}`}
                    >
                      {application.status?.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={application.status}
                      disabled={savingApplication === application.id}
                      onChange={(event) => onStatusChange(application, event.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs sm:text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none disabled:opacity-50 cursor-pointer"
                      aria-label={`Update status for ${application.user?.name || "applicant"}`}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
            {!results.length && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-sm text-[#64748B]">
                  No applications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ConfirmCategoryDeleteDialog({ category, onCancel, onConfirm }) {
  const isOpen = Boolean(category);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) closeDialogAnimated(dialog);
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let pressedOutside = false;
    const handleCancel = (e) => {
      e.preventDefault();
      requestClose();
    };
    const handleDown = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isPointerOutsideDialog(e, dialog);
      }
    };
    const handleUp = (e) => {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutside && isPointerOutsideDialog(e, dialog)) {
        requestClose();
      }
      pressedOutside = false;
    };
    const handleClose = () => {
      if (isOpen) onCancel();
    };
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("pointerdown", handleDown);
    dialog.addEventListener("pointerup", handleUp);
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("pointerdown", handleDown);
      dialog.removeEventListener("pointerup", handleUp);
      dialog.removeEventListener("close", handleClose);
    };
  });

  async function requestClose() {
    await closeDialogAnimated(dialogRef.current);
    onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="confirm-delete-category-title"
      className="admin-modal"
    >
      {category && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
          <h1 id="confirm-delete-category-title" className="text-lg font-bold text-[#0F172A]">
            Delete Category?
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Delete <span className="font-semibold text-[#0F172A]">&ldquo;{category.name}&rdquo;</span>? Existing scholarships in this category will become uncategorized.
          </p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={requestClose}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={async () => {
                await closeDialogAnimated(dialogRef.current);
                onConfirm(category);
              }}
              className="rounded-xl bg-[#EF4444] px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 cursor-pointer"
            >
              Delete Category
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export function CategoriesSystemView({
  categories,
  settings,
  onCreateCategory,
  onToggleCategory,
  onDeleteCategory,
  onSaveSettings,
  onNotify,
}) {
  const [categoryForm, setCategoryForm] = useState({ name: "", description: "" });
  const [systemForm, setSystemForm] = useState(() => ({
    platformName: "ScholarMatch",
    supportEmail: "support@scholarmatch.edu",
    supportUrl: "",
    defaultCurrency: "USD",
    ...settings,
  }));
  const [savingSettings, setSavingSettings] = useState(false);
  const [pendingDeleteCategory, setPendingDeleteCategory] = useState(null);

  async function submitCategory(event) {
    event.preventDefault();
    try {
      await onCreateCategory(categoryForm);
      setCategoryForm({ name: "", description: "" });
      onNotify?.("Category added successfully.", "success");
    } catch (error) {
      onNotify?.(getErrorMessage(error, "Could not create category."), "error");
    }
  }

  async function saveSettings(event) {
    event.preventDefault();
    setSavingSettings(true);
    try {
      await onSaveSettings(systemForm);
      onNotify?.("System settings saved.", "success");
    } catch (error) {
      onNotify?.(getErrorMessage(error, "Could not save system settings."), "error");
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Scholarship Categories</h2>
        <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
          Organize listings by academic category or disable legacy tags.
        </p>
        <form onSubmit={submitCategory} className="mt-5 grid gap-2.5 sm:grid-cols-[1fr_1.2fr_auto]">
          <input
            required
            minLength={2}
            maxLength={80}
            placeholder="Category name"
            value={categoryForm.name}
            onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
            className="rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
          <input
            placeholder="Description (optional)"
            value={categoryForm.description}
            onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
            className="rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E3A8A] transition cursor-pointer"
          >
            Add
          </button>
        </form>
        <div className="mt-5 divide-y divide-[#E2E8F0]">
          {categories.map((category) => (
            <div key={category.id} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[#0F172A]">{category.name}</span>
                <span className="mt-0.5 block text-xs text-[#64748B]">
                  {category.description || "No description"}
                </span>
              </span>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => onToggleCategory(category)}
                  className="text-xs sm:text-sm font-semibold text-[#2563EB] hover:text-[#1E3A8A] cursor-pointer"
                >
                  {category.isActive ? "Disable" : "Enable"}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeleteCategory(category)}
                  className="text-xs sm:text-sm font-semibold text-[#EF4444] hover:text-red-700 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!categories.length && (
            <p className="py-8 text-center text-sm text-[#64748B]">No categories created yet.</p>
          )}
        </div>
      </section>

      <form onSubmit={saveSettings} className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">System Information</h2>
        <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
          Platform identity and support channels displayed to users.
        </p>
        <div className="mt-5 space-y-4">
          <label className="block text-xs font-semibold text-[#0F172A]">
            Platform Name
            <input
              required
              maxLength={160}
              value={systemForm.platformName}
              onChange={(e) => setSystemForm({ ...systemForm, platformName: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </label>
          <label className="block text-xs font-semibold text-[#0F172A]">
            Support Email
            <input
              required
              type="email"
              maxLength={160}
              value={systemForm.supportEmail}
              onChange={(e) => setSystemForm({ ...systemForm, supportEmail: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </label>
          <label className="block text-xs font-semibold text-[#0F172A]">
            Support Website
            <input
              type="url"
              maxLength={160}
              value={systemForm.supportUrl}
              onChange={(e) => setSystemForm({ ...systemForm, supportUrl: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </label>
          <label className="block text-xs font-semibold text-[#0F172A]">
            Default Currency
            <select
              value={systemForm.defaultCurrency}
              onChange={(e) => setSystemForm({ ...systemForm, defaultCurrency: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            >
              {["USD", "ETB", "EUR", "GBP", "KES"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={savingSettings}
          className="mt-5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3A8A] disabled:opacity-50 transition shadow-xs cursor-pointer"
        >
          {savingSettings ? "Saving..." : "Save System Information"}
        </button>
      </form>

      <ConfirmCategoryDeleteDialog
        category={pendingDeleteCategory}
        onCancel={() => setPendingDeleteCategory(null)}
        onConfirm={async (cat) => {
          setPendingDeleteCategory(null);
          await onDeleteCategory(cat);
        }}
      />
    </div>
  );
}

export function ComplaintsView({ complaints, onUpdate }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="border-b border-[#E2E8F0] px-5 py-4">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Reports & Complaints</h2>
        <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
          {complaints.length} submitted reports
        </p>
      </div>
      <div className="divide-y divide-[#E2E8F0]">
        {complaints.map((complaint) => (
          <article
            key={complaint.id}
            className="flex flex-col gap-3.5 p-5 hover:bg-[#F8FAFC] lg:flex-row lg:items-start transition"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                  {complaint.subject}
                </h3>
                <span className="rounded-full bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-0.5 text-xs font-semibold text-[#64748B]">
                  {complaint.targetType}
                  {complaint.targetId ? ` #${complaint.targetId}` : ""}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                {complaint.description}
              </p>
              <p className="mt-1.5 text-xs text-[#64748B]">
                From {complaint.reporter?.name || "Unknown user"} · {formatDate(complaint.createdAt)}
              </p>
              {complaint.adminNote && (
                <p className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs sm:text-sm text-[#0F172A]">
                  Admin note: {complaint.adminNote}
                </p>
              )}
            </div>
            <select
              value={complaint.status}
              onChange={(event) => onUpdate(complaint, event.target.value)}
              className="w-full sm:w-auto self-start rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none cursor-pointer"
            >
              {["OPEN", "IN_REVIEW", "RESOLVED", "DISMISSED"].map((status) => (
                <option key={status} value={status}>
                  {status.replace("_", " ")}
                </option>
              ))}
            </select>
          </article>
        ))}
        {!complaints.length && (
          <p className="px-5 py-12 text-center text-sm text-[#64748B]">
            No reports or complaints have been submitted.
          </p>
        )}
      </div>
    </section>
  );
}

export function ActivityView({ activities }) {
  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
      <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Recent System Activity</h2>
      <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
        Administrator actions recorded for audit transparency.
      </p>
      <div className="mt-5 divide-y divide-[#E2E8F0]">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start gap-3.5 py-3.5">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#2563EB]" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#0F172A]">
                {activity.action}{" "}
                <span className="text-xs font-normal text-[#64748B]">
                  · {activity.entityType}
                  {activity.entityId ? ` #${activity.entityId}` : ""}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                {activity.actor?.name || "System"}
                {activity.details ? ` · ${activity.details}` : ""}
              </p>
            </div>
            <time className="shrink-0 text-xs text-[#64748B]">{formatDate(activity.createdAt)}</time>
          </div>
        ))}
        {!activities.length && (
          <p className="py-10 text-center text-sm text-[#64748B]">
            No activity has been recorded yet.
          </p>
        )}
      </div>
    </section>
  );
}

export function RecommendationsView({ stats }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
          <AdminIcon name="spark" className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-base sm:text-lg font-bold text-[#0F172A]">
          Personalized Recommendations
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          ScholarMatch matches students with active scholarships using GPA, degree level, field of study, and destination preferences when they visit their portal.
        </p>
      </section>
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Recommendation Coverage</h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <p className="text-xs sm:text-sm font-medium text-[#64748B]">Registered Students</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {Number(stats?.registeredStudents || 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <p className="text-xs sm:text-sm font-medium text-[#64748B]">Active Opportunities</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#10B981]">
              {Number(stats?.activeScholarships || 0).toLocaleString()}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ReportsView({ stats, applications }) {
  const items = [
    ["Total scholarships", stats.totalScholarships],
    ["Active scholarships", stats.activeScholarships],
    ["Registered students", stats.registeredStudents],
    ["Registered providers", stats.organizers],
    ["Applications received", stats.applicationsReceived],
    ["Applications to review", stats.pendingApplications],
  ];

  function downloadCsv() {
    const rows = [
      ["Report", "ScholarMatch platform summary"],
      ["Generated at", new Date().toISOString()],
      [],
      ["Metric", "Value"],
      ...items.map(([label, value]) => [label, value]),
      [],
      ["Application ID", "Applicant", "Scholarship", "Status", "Applied at"],
      ...applications.map((application) => [
        application.id,
        application.user?.name || "",
        application.scholarship?.title || "",
        application.status,
        application.appliedAt,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")
      )
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `scholarmatch-admin-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Platform Summary</h2>
          <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
            Export current operational metrics and application logs as CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          className="rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1E3A8A] transition shadow-xs cursor-pointer"
        >
          Export CSV Report
        </button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <p className="text-xs sm:text-sm font-medium text-[#64748B]">{label}</p>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#0F172A]">
              {Number(value || 0).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminSettingsView({ user, onLogout, onNotify }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      onNotify?.("New passwords do not match.", "error");
      return;
    }

    setSaving(true);
    try {
      const response = await api.put("/users/change-password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onNotify?.(response.data.message || "Password updated successfully.", "success");
    } catch (error) {
      onNotify?.(error.response?.data?.message || "Could not update password.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Administrator Account</h2>
            <p className="mt-1 text-xs text-[#64748B]">Your active session and role credentials.</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#EF4444] hover:bg-red-100 transition cursor-pointer"
          >
            <AdminIcon name="logout" className="h-4 w-4 shrink-0" />
            <span>Log out</span>
          </button>
        </div>
        <dl className="mt-5 divide-y divide-[#E2E8F0] text-sm">
          <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="font-medium text-[#64748B]">Full Name</dt>
            <dd className="font-semibold text-[#0F172A]">{user?.name || "—"}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="font-medium text-[#64748B]">Email</dt>
            <dd className="font-semibold text-[#0F172A] break-all">{user?.email || "—"}</dd>
          </div>
          <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <dt className="font-medium text-[#64748B]">Role</dt>
            <dd>
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1E3A8A]">
                {user?.role || "ADMIN"}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="mb-5">
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">Security & Password</h2>
          <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
            Confirm your current password and choose a new password (min 8 characters).
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-current-password"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
            >
              Current Password
            </label>
            <input
              id="admin-current-password"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>
          <div>
            <label
              htmlFor="admin-new-password"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
            >
              New Password
            </label>
            <input
              id="admin-new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>
          <div>
            <label
              htmlFor="admin-confirm-password"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
            >
              Confirm New Password
            </label>
            <input
              id="admin-confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>
          <button
            type="submit"
            disabled={saving || !currentPassword || !newPassword || !confirmPassword}
            className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3A8A] disabled:cursor-not-allowed disabled:opacity-50 transition shadow-xs cursor-pointer"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
