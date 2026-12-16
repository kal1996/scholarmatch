const express = require("express");

const {
  getOrganizerProfile,
  createOrganizerProfile,
  updateOrganizerProfile,
  uploadOrganizerVerificationDocument,
  getOrganizerStats,
} = require("../controllers/organizerController");

const { protect } = require("../middleware/authMiddleware");
const { organizerOnly } = require("../middleware/organizerMiddleware");
const { uploadProviderVerificationDocument } = require("../middleware/providerVerificationUpload");

const router = express.Router();

router.use(protect);
router.use(organizerOnly);

router.get("/profile", getOrganizerProfile);
router.post("/profile", createOrganizerProfile);
router.put("/profile", updateOrganizerProfile);
router.post(
  "/profile/verification-document",
  uploadProviderVerificationDocument,
  uploadOrganizerVerificationDocument
);
router.get("/stats", getOrganizerStats);

module.exports = router;