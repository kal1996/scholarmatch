const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const uploadStudentDocument = require("../middleware/documentUpload");
const {
  getMyDocuments,
  uploadDocument,
  deleteDocument,
  getAllDocumentsAdmin,
  verifyDocument,
} = require("../controllers/documentController");

// Student routes
router.get("/", protect, getMyDocuments);
router.post("/", protect, uploadStudentDocument, uploadDocument);
router.delete("/:id", protect, deleteDocument);

// Admin / Reviewer routes
router.get("/admin/all", protect, adminOnly, getAllDocumentsAdmin);
router.patch("/:id/verify", protect, adminOnly, verifyDocument);

module.exports = router;
