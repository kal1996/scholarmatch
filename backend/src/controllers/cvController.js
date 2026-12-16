const fs = require("fs/promises");
const path = require("path");
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const prisma = require("../utils/prisma");
const { validateCvContent, matchGpaInCv } = require("../utils/cvValidation");
const { calculateProfileReadiness } = require("../utils/studentProfileReadiness");
const { cvStorageDirectory } = require("../middleware/cvUpload");

async function removeStoredCv(storageKey) {
  const filePath = resolvePrivateCvPath(storageKey);
  if (!filePath) return;
  await fs.rm(filePath, { force: true });
}

async function extractStoredCvText(profile) {
  const filePath = resolvePrivateCvPath(profile?.cvStorageKey);
  if (!filePath) {
    throw new Error("The stored CV is unavailable for GPA verification.");
  }
  return extractCvText({
    path: filePath,
    originalname: profile.cvFileName || "student-cv.pdf",
  });
}

async function extractCvText(file) {
  const buffer = await fs.readFile(file.path);
  const extension = path.extname(file.originalname).toLowerCase();

  if (extension === ".pdf") {
    if (!buffer.subarray(0, 1024).includes(Buffer.from("%PDF-"))) {
      throw new Error("The uploaded file is not a valid PDF.");
    }

    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text || "";
    } finally {
      await parser.destroy();
    }
  }

  if (extension === ".docx") {
    if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
      throw new Error("The uploaded file is not a valid DOCX document.");
    }
    const result = await mammoth.extractRawText({ path: file.path });
    return result.value || "";
  }

  throw new Error("Upload a PDF or DOCX CV.");
}

async function uploadStudentCv(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Choose a PDF or DOCX CV to upload." });
  }

  let savedProfile;
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!profile) {
      await removeStoredCv(req.file.filename);
      return res.status(404).json({
        success: false,
        message: "Create your student profile before uploading a CV.",
      });
    }

    let text;
    try {
      text = await extractCvText(req.file);
    } catch (error) {
      await removeStoredCv(req.file.filename);
      return res.status(422).json({
        success: false,
        message: "The CV could not be read. Upload a valid, unencrypted PDF or DOCX file.",
      });
    }

    const validation = validateCvContent(text);
    if (!validation.isValid) {
      await removeStoredCv(req.file.filename);
      return res.status(422).json({
        success: false,
        message: "CV validation failed. Update the file and upload it again.",
        validation,
      });
    }
    const gpaMatchedInCv = matchGpaInCv(text, profile.gpa);

    savedProfile = await prisma.studentProfile.update({
      where: { userId: req.user.id },
      data: {
        cvUrl: "/api/student/cv",
        cvStorageKey: req.file.filename,
        cvFileName: path.basename(req.file.originalname),
        cvMimeType: req.file.mimetype,
        isCvValidated: true,
        gpaMatchedInCv,
        profileCompletion: calculateProfileReadiness({
          ...profile,
          isCvValidated: true,
        }).profileCompletion,
      },
    });

    if (profile.cvStorageKey && profile.cvStorageKey !== req.file.filename) {
      try {
        await removeStoredCv(profile.cvStorageKey);
      } catch (error) {
        console.error("Could not remove a replaced private CV:", error.message);
      }
    }

    return res.status(201).json({
      success: true,
      message: "CV passed automated validation and is ready for provider review.",
      cv: {
        cvUrl: savedProfile.cvUrl,
        isCvValidated: savedProfile.isCvValidated,
        gpaMatchedInCv: savedProfile.gpaMatchedInCv,
        fileName: savedProfile.cvFileName,
        mimeType: savedProfile.cvMimeType,
        validation: {
          wordCount: validation.wordCount,
          keywordMatches: validation.keywordMatches,
        },
      },
    });
  } catch (error) {
    try {
      await removeStoredCv(req.file.filename);
    } catch (cleanupError) {
      console.error("Could not remove a failed CV upload:", cleanupError.message);
    }
    return next(error);
  }
}

async function getStudentCvStatus(req, res, next) {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!profile) {
      return res.status(404).json({ success: false, message: "Student profile not found." });
    }
    res.json({
      success: true,
      cv: {
        isCvValidated: profile.isCvValidated === true,
        gpaMatchedInCv: profile.gpaMatchedInCv === true,
        fileName: profile.cvFileName || null,
        mimeType: profile.cvMimeType || null,
        cvUrl: profile.isCvValidated ? "/api/student/cv" : null,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function sendStudentCv(req, res, next) {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!profile?.isCvValidated || !profile.cvStorageKey) {
      return res.status(404).json({ success: false, message: "No validated CV is available." });
    }
    return sendPrivateCv(profile, res, next);
  } catch (error) {
    next(error);
  }
}

async function sendProviderApplicantCv(req, res, next) {
  try {
    const applicationId = Number(req.params.appId);
    if (!Number.isInteger(applicationId) || applicationId < 1) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
    });
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    const scholarship = await prisma.scholarship.findUnique({
      where: { id: application.scholarshipId },
    });
    if (!scholarship || scholarship.organizerId !== req.organizerProfile?.id) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: application.userId },
    });
    if (!profile?.isCvValidated || !profile.cvStorageKey) {
      return res.status(404).json({ success: false, message: "The applicant has no validated CV." });
    }
    return sendPrivateCv(profile, res, next);
  } catch (error) {
    next(error);
  }
}

function sendPrivateCv(profile, res, next) {
  const filePath = resolvePrivateCvPath(profile.cvStorageKey);
  if (!filePath) {
    return res.status(404).json({ success: false, message: "CV file not found." });
  }
  res.set({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  return res.sendFile(filePath, {
    headers: {
      "Content-Type": profile.cvMimeType || "application/octet-stream",
      "Content-Disposition":
        profile.cvMimeType === "application/pdf" ? "inline" : "attachment",
    },
  }, (error) => {
    if (!error || res.headersSent) return;
    if (error.statusCode === 404 || error.code === "ENOENT") {
      return res.status(404).json({ success: false, message: "CV file not found." });
    }
    next(error);
  });
}

function resolvePrivateCvPath(storageKey) {
  if (
    typeof storageKey !== "string" ||
    !storageKey ||
    path.basename(storageKey) !== storageKey
  ) {
    return null;
  }
  const filePath = path.resolve(cvStorageDirectory, storageKey);
  const relativePath = path.relative(cvStorageDirectory, filePath);
  if (
    !relativePath ||
    relativePath.startsWith(`..${path.sep}`) ||
    relativePath === ".." ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }
  return filePath;
}

module.exports = {
  uploadStudentCv,
  getStudentCvStatus,
  sendStudentCv,
  sendProviderApplicantCv,
  extractStoredCvText,
};
