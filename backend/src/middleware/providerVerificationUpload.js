const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const providerVerificationStorageDirectory = process.env.PRIVATE_PROVIDER_VERIFICATION_STORAGE_DIR
  ? path.resolve(process.env.PRIVATE_PROVIDER_VERIFICATION_STORAGE_DIR)
  : path.join(__dirname, "../../private/provider-verification");
const publicUploadsDirectory = path.resolve(__dirname, "../../uploads");
const relativeToPublicUploads = path.relative(publicUploadsDirectory, providerVerificationStorageDirectory);
if (
  relativeToPublicUploads === "" ||
  (!relativeToPublicUploads.startsWith(`..${path.sep}`) &&
    relativeToPublicUploads !== ".." &&
    !path.isAbsolute(relativeToPublicUploads))
) {
  throw new Error("Provider verification documents must be stored outside the public uploads directory.");
}

fs.mkdirSync(providerVerificationStorageDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, providerVerificationStorageDirectory),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowed = extension === ".pdf" && file.mimetype === "application/pdf";
    callback(allowed ? null : new Error("Upload a PDF accreditation or license document."), allowed);
  },
});

function uploadProviderVerificationDocument(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (!error) return next();
    const message =
      error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
        ? "Verification PDFs must be 5 MB or smaller."
        : error.message;
    res.status(400).json({ success: false, message });
  });
}

module.exports = {
  providerVerificationStorageDirectory,
  uploadProviderVerificationDocument,
};
