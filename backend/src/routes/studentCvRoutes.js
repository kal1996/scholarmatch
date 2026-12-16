const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { uploadCv } = require("../middleware/cvUpload");
const { uploadStudentProfileAndDocs } = require("../middleware/studentProfileAndDocsUpload");
const {
  uploadStudentCv,
  getStudentCvStatus,
  sendStudentCv,
} = require("../controllers/cvController");
const {
  updateStudentProfileAndDocs,
  sendStudentTranscript,
} = require("../controllers/studentProfileVerificationController");

const router = express.Router();

router.use(protect);
router.use((req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res.status(403).json({ success: false, message: "Student access required." });
  }
  next();
});

router.get("/cv/status", getStudentCvStatus);
router.get("/cv", sendStudentCv);
router.post("/upload-cv", uploadCv, uploadStudentCv);
router.get("/transcript", sendStudentTranscript);
router.post("/profile-and-docs", uploadStudentProfileAndDocs, updateStudentProfileAndDocs);

module.exports = router;
