const express = require("express");

const {
  createOrganizerScholarship,
  getOrganizerScholarships,
  getOrganizerScholarshipById,
  updateOrganizerScholarship,
  deleteOrganizerScholarship,
} = require("../controllers/organizerScholarshipController");

const { protect } = require("../middleware/authMiddleware");
const { organizerOnly } = require("../middleware/organizerMiddleware");

const router = express.Router();

router.use(protect);
router.use(organizerOnly);

router.post("/", createOrganizerScholarship);
router.get("/", getOrganizerScholarships);
router.get("/:id", getOrganizerScholarshipById);
router.put("/:id", updateOrganizerScholarship);
router.delete("/:id", deleteOrganizerScholarship);

module.exports = router;