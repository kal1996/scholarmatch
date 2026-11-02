const express = require("express");

const {
  register,
  registerOrganizer,
  login,
} = require("../controllers/authController");

const router = express.Router();

// Student registration
router.post("/register", register);

// Organizer registration
router.post("/register-organizer", registerOrganizer);

// Login for Student, Organizer and Admin
router.post("/login", login);

module.exports = router;