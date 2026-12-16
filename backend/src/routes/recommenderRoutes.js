const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  listRecommenderDirectory,
  getRecommenderProfile,
  updateRecommenderProfile,
  getRecommenderStats,
  getSubmittedLetters,
} = require("../controllers/recommenderController");

router.get("/directory", listRecommenderDirectory);
router.get("/profile", protect, getRecommenderProfile);
router.put("/profile", protect, updateRecommenderProfile);
router.get("/stats", protect, getRecommenderStats);
router.get("/letters", protect, getSubmittedLetters);

module.exports = router;
