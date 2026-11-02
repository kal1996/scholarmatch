const express = require("express");

const {
  getOrganizerApplications,
  updateOrganizerApplicationStatus,
} = require("../controllers/organizerApplicationController");

const { protect } = require("../middleware/authMiddleware");
const { organizerOnly } = require("../middleware/organizerMiddleware");

const router = express.Router();

router.use(protect);
router.use(organizerOnly);

// View applications for organizer's scholarships
router.get("/", getOrganizerApplications);

// Update application status
router.put("/:id/status", updateOrganizerApplicationStatus);

module.exports = router;