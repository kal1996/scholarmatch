const express = require("express");

const {
  register,
  registerOrganizer,
  registerRecommender,
  login,
  forgotPassword,
  resetPassword,
  googleOAuthStart,
  googleOAuthCallback,
  githubOAuthStart,
  githubOAuthCallback,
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
router.post("/reset-password/:token", resetPassword);
router.get("/oauth/google", googleOAuthStart);
router.get("/oauth/google/callback", googleOAuthCallback);
router.get("/oauth/github", githubOAuthStart);
router.get("/oauth/github/callback", githubOAuthCallback);

module.exports = router;
