const express = require("express");
const { getPendingProviders, verifyProvider } = require("../controllers/adminProviderController");
const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

const router = express.Router();

router.use(protect, requireAdmin);
router.get("/pending", getPendingProviders);
router.patch("/:id/verify", verifyProvider);

module.exports = router;
