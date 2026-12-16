import { useEffect, useRef } from "react";
import {
  AdminIcon,
  closeDialogAnimated,
  isPointerOutsideDialog,
} from "./adminConstants";

export default function ConfirmDeleteScholarshipModal({
  scholarship,
  deleting,
  onCancel,
  onConfirm,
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
      if (!deleting) requestClose();
    }

    function handlePointerDown(event) {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isPointerOutsideDialog(event, dialog);
      }
    }

    function handlePointerUp(event) {
      if (
        !("closedBy" in HTMLDialogElement.prototype) &&
        !deleting &&
        pressedOutside &&
        isPointerOutsideDialog(event, dialog)
      ) {
        requestClose();
      }
      pressedOutside = false;
    }

    function handleClose() {
      if (isOpen) onCancel();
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
    if (deleting) return;
    await closeDialogAnimated(dialogRef.current);
    onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      closedby={deleting ? "none" : "any"}
      aria-labelledby="confirm-delete-scholarship-title"
      className="admin-modal"
    >
      {scholarship && (
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#EF4444]">
            <AdminIcon name="trash" className="h-6 w-6" />
          </div>

          <h1
            id="confirm-delete-scholarship-title"
            className="mt-4 text-center text-lg font-bold text-[#0F172A]"
          >
            Delete Scholarship?
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-[#64748B]">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#0F172A]">
              &ldquo;{scholarship.title}&rdquo;
            </span>
            ? This action cannot be undone.
            {(scholarship.applicationCount || 0) > 0 && (
              <span className="mt-2 block rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-[#EF4444]">
                Note: This listing has {scholarship.applicationCount} existing application(s), so it will be safely deactivated to preserve student records.
              </span>
            )}
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              disabled={deleting}
              onClick={requestClose}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => onConfirm(scholarship)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EF4444] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-600 disabled:opacity-50 transition cursor-pointer"
            >
              {deleting ? "Deleting..." : "Delete Scholarship"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
