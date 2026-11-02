const express = require("express");

const {
  getRecommendations,
} = require("../controllers/recommendationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All recommendation routes require login
router.use(protect);

// GET /api/recommendations
router.get("/", getRecommendations);

module.exports = router;