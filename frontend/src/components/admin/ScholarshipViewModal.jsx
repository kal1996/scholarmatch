import { useEffect, useRef } from "react";
import {
  AdminIcon,
  DEGREE_LABELS,
  closeDialogAnimated,
  formatAmount,
  formatDate,
  getScholarshipStatus,
  isPointerOutsideDialog,
} from "./adminConstants";

export default function ScholarshipViewModal({
  scholarship,
  onClose,
  onEdit,
}) {
  const isOpen = Boolean(scholarship);
  const dialogRef = useRef(null);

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
      requestClose();
    }

    function handlePointerDown(event) {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isPointerOutsideDialog(event, dialog);
      }
    }

    function handlePointerUp(event) {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutside && isPointerOutsideDialog(event, dialog)) {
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
    await closeDialogAnimated(dialogRef.current);
    onClose();
  }

  const status = scholarship ? getScholarshipStatus(scholarship) : "";
  const statusStyles =
    status === "Active"
      ? "bg-emerald-50 text-[#10B981] border-emerald-200"
      : status === "Expired" || status === "Rejected"
      ? "bg-red-50 text-[#EF4444] border-red-200"
      : status === "Pending"
      ? "bg-blue-50 text-[#2563EB] border-blue-200"
      : "bg-slate-100 text-[#64748B] border-slate-200";

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="admin-view-scholarship-title"
      className="admin-slideover"
    >
      {scholarship && (
        <div className="flex h-full w-full flex-col bg-white shadow-2xl border-l border-[#E2E8F0]">
          <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] px-6 py-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyles}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {status}
                </span>
                {scholarship.degreeLevel && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1E3A8A]">
                    {DEGREE_LABELS[scholarship.degreeLevel] || scholarship.degreeLevel}
                  </span>
                )}
              </div>
              <h1
                id="admin-view-scholarship-title"
                className="mt-2 text-lg font-bold text-[#0F172A] leading-snug"
              >
                {scholarship.title}
              </h1>
              <p className="mt-1 text-xs text-[#64748B]">
                {scholarship.provider || scholarship.organizer?.organizationName || "Provider"}
                {scholarship.country ? ` · ${scholarship.country}` : ""}
              </p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={requestClose}
              aria-label="Close scholarship details"
              className="rounded-lg p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
            >
              <AdminIcon name="close" className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Award Amount
                </p>
                <p className="mt-1 text-base font-bold text-[#0F172A]">
                  {formatAmount(scholarship.fundingAmount, scholarship.currency)}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Deadline
                </p>
                <p className="mt-1 text-base font-bold text-[#0F172A]">
                  {formatDate(scholarship.deadline)}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Applications
                </p>
                <p className="mt-1 text-base font-bold text-[#0F172A]">
                  {scholarship.applicationCount || 0} received
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Minimum GPA
                </p>
                <p className="mt-1 text-base font-bold text-[#0F172A]">
                  {scholarship.minimumGPA !== null && scholarship.minimumGPA !== undefined
                    ? `${scholarship.minimumGPA} / 4.0`
                    : "Not specified"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Description
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                  {scholarship.description}
                </p>
              </div>

              {scholarship.eligibility && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Eligibility Criteria
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A]">
                    {scholarship.eligibility}
                  </p>
                </div>
              )}

              <dl className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#64748B]">Field of study</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {scholarship.fieldOfStudy || "All fields"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#64748B]">Category</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {scholarship.category?.name || "Uncategorized"}
                  </dd>
                </div>
                {scholarship.applicationURL && (
                  <div className="flex items-center justify-between py-3 gap-4">
                    <dt className="text-[#64748B]">External link</dt>
                    <dd className="truncate">
                      <a
                        href={scholarship.applicationURL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                      >
                        Visit portal
                        <AdminIcon name="external" className="h-3.5 w-3.5" />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
            <button
              type="button"
              onClick={requestClose}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={async () => {
                const target = scholarship;
                await closeDialogAnimated(dialogRef.current);
                onClose();
                onEdit(target);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1E3A8A] transition cursor-pointer"
            >
              <AdminIcon name="edit" className="h-4 w-4" />
              Edit Scholarship
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
