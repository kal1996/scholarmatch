
const express = require("express");

const {
  getScholarships,
  getScholarshipById,
  getScholarshipEligibility,
  createScholarship,
  updateScholarship,
  deleteScholarship,
} = require("../controllers/scholarshipController");
const { getRecommendations } = require("../controllers/recommendationController");
const {
  saveScholarship,
  removeSavedScholarship,
} = require("../controllers/savedScholarshipController");

const { protect, optionalAuth } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

// GET recommended scholarships for logged-in student (must be before /:id)
router.get("/recommended", protect, getRecommendations);

// GET eligibility feedback for one scholarship
router.get("/:id/eligibility", protect, getScholarshipEligibility);

// GET all active scholarships
router.get("/", getScholarships);

// GET one scholarship by ID
router.get("/:id", getScholarshipById);

// SAVE / UNSAVE scholarship bookmark
router.post("/:id/save", protect, saveScholarship);
router.delete("/:id/save", protect, removeSavedScholarship);

// CREATE scholarship / post - accessible with optional auth (admin, organizer, student, or guest)
router.post("/", optionalAuth, createScholarship);

// UPDATE scholarship - Admin only
router.put("/:id", protect, adminOnly, updateScholarship);

// DELETE scholarship - Admin only
router.delete("/:id", protect, adminOnly, deleteScholarship);

module.exports = router;

