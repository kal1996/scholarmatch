const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  broadcastNotification,
} = require("../controllers/notificationController");

router.get("/", protect, getMyNotifications);
router.patch("/read-all", protect, markAllAsRead);
router.patch("/:id/read", protect, markAsRead);
router.post("/broadcast", protect, adminOnly, broadcastNotification);

module.exports = router;
