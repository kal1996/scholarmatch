const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const { cvStorageDirectory } = require("./cvUpload");

const transcriptStorageDirectory = process.env.PRIVATE_TRANSCRIPT_STORAGE_DIR
  ? path.resolve(process.env.PRIVATE_TRANSCRIPT_STORAGE_DIR)
  : path.join(__dirname, "../../private/transcripts");
const publicUploadsDirectory = path.resolve(__dirname, "../../uploads");
const relativeToPublicUploads = path.relative(publicUploadsDirectory, transcriptStorageDirectory);
if (
  relativeToPublicUploads === "" ||
  (!relativeToPublicUploads.startsWith(`..${path.sep}`) &&
    relativeToPublicUploads !== ".." &&
    !path.isAbsolute(relativeToPublicUploads))
) {
  throw new Error("Private transcript storage must be outside the publicly served uploads directory.");
}

for (const directory of [cvStorageDirectory, transcriptStorageDirectory]) {
  fs.mkdirSync(directory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, file, callback) => {
    callback(null, file.fieldname === "cv" ? cvStorageDirectory : transcriptStorageDirectory);
  },
  filename: (_req, file, callback) => {
    callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

function fileFilter(_req, file, callback) {
  const extension = path.extname(file.originalname).toLowerCase();
  const isCv = file.fieldname === "cv";
  const validPdf = extension === ".pdf" && file.mimetype === "application/pdf";
  const validDocx =
    extension === ".docx" &&
    [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/zip",
      "application/octet-stream",
    ].includes(file.mimetype);
  const validImage =
    ([ ".jpg", ".jpeg" ].includes(extension) && file.mimetype === "image/jpeg") ||
    (extension === ".png" && file.mimetype === "image/png");

  const allowed = isCv ? validPdf || validDocx : validPdf || validImage;
  callback(
    allowed ? null : new Error(isCv
      ? "CV files must be PDF or DOCX."
      : "Transcripts must be PDF, JPG, JPEG, or PNG."),
    allowed
  );
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 2 },
  fileFilter,
}).fields([
  { name: "cv", maxCount: 1 },
  { name: "transcript", maxCount: 1 },
]);

function uploadStudentProfileAndDocs(req, res, next) {
  upload(req, res, (error) => {
    if (!error) return next();
    const message =
      error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
        ? "Each CV or transcript file must be 5 MB or smaller."
        : error.message;
    res.status(400).json({ success: false, message });
  });
}

module.exports = {
  cvStorageDirectory,
  transcriptStorageDirectory,
  uploadStudentProfileAndDocs,
};
