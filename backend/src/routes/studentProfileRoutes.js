
const express = require("express");

const {
  getMyProfile,
  createProfile,
  updateProfile,
} = require("../controllers/studentProfileController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All profile routes require login
router.use(protect);

// Get my profile
router.get("/", getMyProfile);

// Create my profile
router.post("/", createProfile);

// Update my profile
router.put("/", updateProfile);

module.exports = router;

