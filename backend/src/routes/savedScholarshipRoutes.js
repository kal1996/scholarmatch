
const express = require("express");

const {
  saveScholarship,
  getSavedScholarships,
  removeSavedScholarship,
} = require("../controllers/savedScholarshipController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All saved scholarship routes require login
router.use(protect);

// Save a scholarship
router.post("/", saveScholarship);

// Get my saved scholarships
router.get("/", getSavedScholarships);

// Remove a saved scholarship
router.delete("/:scholarshipId", removeSavedScholarship);

module.exports = router;

