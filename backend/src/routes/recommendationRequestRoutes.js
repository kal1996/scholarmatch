const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const uploadRecommendationLetter = require("../middleware/recommendationLetterUpload");
const {
  listRecommenders,
  createRequest,
  listStudentRequests,
  listAssignedRequests,
  updateDecision,
  submitLetter,
  downloadLetter,
} = require("../controllers/recommendationRequestController");

const router = express.Router();

function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return res.status(403).json({
        success: false,
        message: `${role === "STUDENT" ? "Student" : "Recommender"} access required.`,
      });
    }
    next();
  };
}

router.use(protect);

router.get("/recommenders", requireRole("STUDENT"), listRecommenders);
router.get("/student", requireRole("STUDENT"), listStudentRequests);
router.post("/", requireRole("STUDENT"), createRequest);
router.get("/assigned", requireRole("RECOMMENDER"), listAssignedRequests);
router.patch("/:id/decision", requireRole("RECOMMENDER"), updateDecision);
router.post(
  "/:id/submit",
  requireRole("RECOMMENDER"),
  uploadRecommendationLetter,
  submitLetter
);
router.get("/:id/file", downloadLetter);

module.exports = router;
