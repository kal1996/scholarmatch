
const express = require("express");

const {
  createApplication,
  getMyApplications,
  getApplicationById,
  updateApplication,
  getAllApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

// All application routes require login
router.use(protect);

// ==========================================
// ADMIN ROUTES
// ==========================================

// Admin gets all student applications
router.get("/admin/all", adminOnly, getAllApplications);

// Admin changes application status
router.put("/admin/:id/status", adminOnly, updateApplicationStatus);


// ==========================================
// STUDENT ROUTES
// ==========================================

// Student creates an application
router.post("/", createApplication);

// Student gets their applications
router.get("/", getMyApplications);

// Student gets one of their applications
router.get("/:id", getApplicationById);

// Student updates or withdraws their application
router.put("/:id", updateApplication);

module.exports = router;

