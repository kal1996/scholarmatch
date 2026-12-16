export const DEGREE_OPTIONS = [
  { value: "DIPLOMA", label: "Diploma" },
  { value: "BACHELOR", label: "Bachelor's" },
  { value: "MASTER", label: "Master's" },
  { value: "PHD", label: "PhD" },
];

export const DEGREE_LABELS = {
  DIPLOMA: "Diploma",
  BACHELOR: "Bachelor's",
  MASTER: "Master's",
  PHD: "PhD",
};

export const CURRENCY_OPTIONS = ["USD", "EUR", "GBP", "CAD", "AUD", "ETB", "KES", "NGN", "ZAR"];

export const COUNTRY_SUGGESTIONS = [
  "Global (Any Country)",
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
  "Netherlands",
  "Sweden",
  "Switzerland",
  "Australia",
  "Japan",
  "South Korea",
  "Ethiopia",
  "Kenya",
  "South Africa",
  "France",
  "Italy",
];

export function getErrorMessage(error, fallback = "Could not load admin dashboard data.") {
  return error?.response?.data?.message || fallback;
}

export function formatAmount(amount, currency) {
  if (amount === null || amount === undefined || amount === "") return "Not specified";
  return `${currency || "USD"} ${Number(amount).toLocaleString()}`;
}

export function formatDate(value) {
  if (!value) return "Not set";
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getScholarshipStatus(scholarship) {
  if (!scholarship) return "Draft";
  if (scholarship.publicationStatus === "PENDING") return "Pending";
  if (scholarship.publicationStatus === "REJECTED") return "Rejected";
  if (scholarship.publicationStatus === "DRAFT") return "Draft";
  if (scholarship.deadline && new Date(scholarship.deadline) < new Date()) return "Expired";
  if (!scholarship.isActive) return "Closed";
  return "Active";
}

let cachedSupportsDisplayTransition;
function canTransitionDisplay() {
  if (cachedSupportsDisplayTransition !== undefined) return cachedSupportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  if (getComputedStyle(probe).display !== "block") {
    probe.remove();
    cachedSupportsDisplayTransition = false;
    return false;
  }
  probe.style.display = "none";
  cachedSupportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return cachedSupportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto")) && canTransitionDisplay();
}

/**
 * Smoothly closes a top-layer <dialog>, animating exit in browsers without
 * native overlay + discrete display transition support.
 */
export async function closeDialogAnimated(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((resolve) => setTimeout(resolve, 350)),
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  if (dialog.open) {
    dialog.close();
  }
}

/**
 * Fallback light-dismiss listener for browsers lacking <dialog closedby="any">.
 */
export function isPointerOutsideDialog(event, dialog) {
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export { default as AdminIcon } from "./AdminIcon";
