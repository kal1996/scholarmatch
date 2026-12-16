const express = require("express");

const {
  register,
  registerOrganizer,
  registerRecommender,
  login,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const { validateProviderDomainRequest } = require("../middleware/providerDomainValidation");

const router = express.Router();

// Student registration
router.post("/register", register);

// Organizer registration
router.post("/register-organizer", validateProviderDomainRequest, registerOrganizer);
router.post("/register-provider", validateProviderDomainRequest, registerOrganizer);

// Recommender registration
router.post("/register-recommender", registerRecommender);

// Login for all account roles
router.post("/login", login);

// Forgot & reset password
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;
