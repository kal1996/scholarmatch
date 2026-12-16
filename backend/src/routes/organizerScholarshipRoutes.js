const express = require("express");

const {
  createOrganizerScholarship,
  getOrganizerScholarships,
  getOrganizerScholarshipById,
  updateOrganizerScholarship,
  deleteOrganizerScholarship,
  duplicateOrganizerScholarship,
} = require("../controllers/organizerScholarshipController");

const { protect } = require("../middleware/authMiddleware");
const { organizerOnly, requireVerifiedProvider } = require("../middleware/organizerMiddleware");

const router = express.Router();

router.use(protect);
router.use(organizerOnly);

router.post("/", requireVerifiedProvider, createOrganizerScholarship);
router.get("/", getOrganizerScholarships);
router.get("/:id", getOrganizerScholarshipById);
router.put("/:id", updateOrganizerScholarship);
router.delete("/:id", deleteOrganizerScholarship);
router.post("/:id/duplicate", requireVerifiedProvider, duplicateOrganizerScholarship);

module.exports = router;