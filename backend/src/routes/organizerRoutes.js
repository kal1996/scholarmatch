const express = require("express");

const {
  getOrganizerProfile,
  createOrganizerProfile,
  updateOrganizerProfile,
} = require("../controllers/organizerController");

const { protect } = require("../middleware/authMiddleware");
const { organizerOnly } = require("../middleware/organizerMiddleware");

const router = express.Router();

router.use(protect);
router.use(organizerOnly);

router.get("/profile", getOrganizerProfile);
router.post("/profile", createOrganizerProfile);
router.put("/profile", updateOrganizerProfile);

module.exports = router;