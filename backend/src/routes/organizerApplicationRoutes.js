const express = require("express");

const {
  getOrganizerApplications,
  getScholarshipApplicants,
  getApplicationDetails,
  updateOrganizerApplicationStatus,
  evaluateApplication,
  bulkUpdateOrganizerApplicationStatus,
} = require("../controllers/organizerApplicationController");

const { protect } = require("../middleware/authMiddleware");
const { organizerOnly, verifiedOrganizerOnly } = require("../middleware/organizerMiddleware");

const router = express.Router();

router.use(protect);
router.use(organizerOnly);
router.use(verifiedOrganizerOnly);

// View applications for organizer's scholarships
router.get("/", getOrganizerApplications);
router.get("/scholarships/:id/applicants", getScholarshipApplicants);

// View detailed application with documents & letters
router.get("/:id/details", getApplicationDetails);

// Evaluate application
router.post("/:id/evaluate", evaluateApplication);

// Bulk update application status (must come before /:id/status to avoid route collision)
router.put("/bulk-status", bulkUpdateOrganizerApplicationStatus);

// Update single application status
router.put("/:id/status", updateOrganizerApplicationStatus);
router.patch("/:id/status", updateOrganizerApplicationStatus);

module.exports = router;
