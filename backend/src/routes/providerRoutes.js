const express = require("express");
const prisma = require("../utils/prisma");
const { protect } = require("../middleware/authMiddleware");
const { organizerOnly, requireVerifiedProvider } = require("../middleware/organizerMiddleware");
const { createOrganizerScholarship } = require("../controllers/organizerScholarshipController");
const {
  getScholarshipApplicants,
  updateOrganizerApplicationStatus,
} = require("../controllers/organizerApplicationController");
const { sendProviderApplicantCv } = require("../controllers/cvController");
const {
  sendProviderApplicantTranscript,
} = require("../controllers/studentProfileVerificationController");

const router = express.Router();

router.use(protect, organizerOnly, requireVerifiedProvider);
router.post("/scholarships", createOrganizerScholarship);
router.get("/scholarships/:id/applicants", getScholarshipApplicants);
router.get("/applications/:appId/cv", sendProviderApplicantCv);
router.get("/applications/:appId/transcript", sendProviderApplicantTranscript);
router.patch("/applications/:id/status", updateOrganizerApplicationStatus);

module.exports = router;
