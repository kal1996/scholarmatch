const multer = require("multer");
const path = require("path");

const allowedTypes = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain",
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes[extension] !== file.mimetype) {
      callback(new Error("Upload a PDF, DOCX, or TXT recommendation letter."));
      return;
    }
    callback(null, true);
  },
});

function uploadRecommendationLetter(req, res, next) {
  upload.single("letterFile")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    const message =
      error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
        ? "Recommendation letters must be 5 MB or smaller."
        : error.message;
    res.status(400).json({ success: false, message });
  });
}

module.exports = uploadRecommendationLetter;
