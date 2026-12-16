const express = require("express");

const {
  getDashboardSummary,
  getAdminScholarships,
  getAdminStudents,
  getAdminAccounts,
  createRecommenderAccount,
  updateAccountStatus,
  getAdminProviders,
  updateProviderVerification,
  sendProviderVerificationDocument,
  getPublicationRequests,
  resolvePublicationRequest,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminComplaints,
  updateComplaint,
  getAdminActivities,
  getSystemSettings,
  updateSystemSettings,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

const router = express.Router();

router.use(protect, adminOnly);
router.get("/dashboard", getDashboardSummary);
router.get("/scholarships", getAdminScholarships);
router.get("/students", getAdminStudents);
router.get("/accounts", getAdminAccounts);
router.post("/recommenders", createRecommenderAccount);
router.put("/accounts/:id/status", updateAccountStatus);
router.get("/providers", getAdminProviders);
router.patch("/providers/:id/verify", updateProviderVerification);
router.get("/providers/:id/verification-document", sendProviderVerificationDocument);
router.put("/providers/:id/verification", updateProviderVerification);
router.patch("/verify-provider/:providerId", (req, res, next) => {
  req.params.id = req.params.providerId;
  req.body = req.body || {};
  if (req.body.status === undefined) req.body.status = "VERIFIED";
  next();
}, updateProviderVerification);
router.get("/publication-requests", getPublicationRequests);
router.put("/publication-requests/:id", resolvePublicationRequest);
router.get("/categories", getCategories);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);
router.get("/complaints", getAdminComplaints);
router.put("/complaints/:id", updateComplaint);
router.get("/activities", getAdminActivities);
router.get("/settings", getSystemSettings);
router.put("/settings", updateSystemSettings);

module.exports = router;
