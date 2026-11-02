
const express = require("express");

const {
  getScholarships,
  getScholarshipById,
  createScholarship,
  updateScholarship,
  deleteScholarship,
} = require("../controllers/scholarshipController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

// GET all active scholarships
router.get("/", getScholarships);

// GET one scholarship by ID
router.get("/:id", getScholarshipById);

// CREATE scholarship - Admin only
router.post("/", protect, adminOnly, createScholarship);

// UPDATE scholarship - Admin only
router.put("/:id", protect, adminOnly, updateScholarship);

// DELETE scholarship - Admin only
router.delete("/:id", protect, adminOnly, deleteScholarship);

module.exports = router;

