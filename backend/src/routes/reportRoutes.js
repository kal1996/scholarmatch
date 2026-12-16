const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getReports,
  generateReport,
  deleteReport,
} = require("../controllers/reportController");

router.get("/", protect, getReports);
router.post("/generate", protect, generateReport);
router.delete("/:id", protect, deleteReport);

module.exports = router;
