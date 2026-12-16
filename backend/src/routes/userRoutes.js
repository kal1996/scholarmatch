const express = require("express");

const { protect } = require("../middleware/authMiddleware");
const {
  getProfile,
  updateUser,
  changePassword,
} = require("../controllers/userController");

const router = express.Router();

router.use(protect);

router.get("/me", getProfile);
router.put("/profile", updateUser);
router.put("/change-password", changePassword);

module.exports = router;
