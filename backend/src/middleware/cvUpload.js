const fs = require("fs");
const path = require("path");
const multer = require("multer");

const cvStorageDirectory = process.env.PRIVATE_CV_STORAGE_DIR
  ? path.resolve(process.env.PRIVATE_CV_STORAGE_DIR)
  : path.join(__dirname, "../../private/cvs");
const publicUploadsDirectory = path.resolve(__dirname, "../../uploads");
const relativeToPublicUploads = path.relative(publicUploadsDirectory, cvStorageDirectory);
if (
  relativeToPublicUploads === "" ||
  (!relativeToPublicUploads.startsWith(`..${path.sep}`) &&
    relativeToPublicUploads !== ".." &&
    !path.isAbsolute(relativeToPublicUploads))
) {
  throw new Error("Private CV storage must be outside the publicly served uploads directory.");
}

fs.mkdirSync(cvStorageDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, cvStorageDirectory),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${require("crypto").randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    const validPdf = extension === ".pdf" && file.mimetype === "application/pdf";
    const validDocx =
      extension === ".docx" &&
      [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/zip",
        "application/octet-stream",
      ].includes(file.mimetype);

    callback(
      validPdf || validDocx ? null : new Error("Upload a PDF or DOCX CV."),
      validPdf || validDocx
    );
  },
});

function uploadCv(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (!error) return next();

    const message =
      error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
        ? "CV files must be 5 MB or smaller."
        : error.message;
    res.status(400).json({ success: false, message });
  });
}

module.exports = {
  cvStorageDirectory,
  uploadCv,
};
