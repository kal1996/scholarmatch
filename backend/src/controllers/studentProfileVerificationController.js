const fs = require("fs/promises");
const path = require("path");
const prisma = require("../utils/prisma");
const { calculateProfileReadiness } = require("../utils/studentProfileReadiness");
const { extractCvText } = require("./cvController");
const { validateCvContent } = require("../utils/cvValidation");
const {
  extractTranscriptText,
  validateTranscriptText,
  matchGpaInTranscript,
} = require("../utils/transcriptVerification");
const {
  cvStorageDirectory,
  transcriptStorageDirectory,
} = require("../middleware/studentProfileAndDocsUpload");

const VALID_DEGREE_LEVELS = ["DIPLOMA", "BACHELOR", "MASTER", "PHD"];

function parsePreferredCountries(value, existingValue = []) {
  if (value === undefined) return existingValue;
  let countries;
  try {
    countries = typeof value === "string" ? JSON.parse(value) : value;
  } catch (_error) {
    throw new Error("Preferred countries must be a JSON array.");
  }
  if (!Array.isArray(countries) || countries.some((country) => typeof country !== "string")) {
    throw new Error("Preferred countries must be a list of country names.");
  }
  return [...new Set(countries.map((country) => country.trim()).filter(Boolean))];
}

function normalizeProfileFields(body, existingProfile = {}) {
  const degreeLevel = body.degreeLevel === undefined
    ? existingProfile.degreeLevel || null
    : String(body.degreeLevel || "").trim().toUpperCase();
  if (degreeLevel && !VALID_DEGREE_LEVELS.includes(degreeLevel)) {
    throw new Error("Choose a valid degree level.");
  }

  const gpa = body.gpa === undefined
    ? existingProfile.gpa ?? null
    : body.gpa === "" || body.gpa === null ? null : Number(body.gpa);
  if (gpa !== null && (!Number.isFinite(gpa) || gpa < 0 || gpa > 4)) {
    throw new Error("GPA must be between 0.0 and 4.0.");
  }

  const graduationYear = body.graduationYear === undefined
    ? existingProfile.graduationYear ?? null
    : body.graduationYear === "" || body.graduationYear === null
      ? null
      : Number(body.graduationYear);
  if (graduationYear !== null &&
      (!Number.isInteger(graduationYear) || graduationYear < 1900 || graduationYear > 2150)) {
    throw new Error("Enter a valid graduation year.");
  }

  return {
    degreeLevel,
    fieldOfStudy: body.fieldOfStudy === undefined
      ? existingProfile.fieldOfStudy || existingProfile.major || null
      : String(body.fieldOfStudy || "").trim() || null,
    major: body.fieldOfStudy === undefined
      ? existingProfile.major || existingProfile.fieldOfStudy || null
      : String(body.fieldOfStudy || "").trim() || null,
    gpa,
    graduationYear,
    preferredCountries: parsePreferredCountries(body.preferredCountries, existingProfile.preferredCountries || []),
  };
}

function resolveStoragePath(directory, key) {
  if (typeof key !== "string" || !key || path.basename(key) !== key) return null;
  const filePath = path.resolve(directory, key);
  const relativePath = path.relative(directory, filePath);
  if (!relativePath || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
    return null;
  }
  return filePath;
}

async function removeUpload(file, directory) {
  if (!file) return;
  const filePath = resolveStoragePath(directory, file.filename);
  if (filePath) await fs.rm(filePath, { force: true });
}

async function removeReplacedFile(directory, oldKey, newKey) {
  if (!oldKey || oldKey === newKey) return;
  const oldPath = resolveStoragePath(directory, oldKey);
  if (!oldPath) return;
  try {
    await fs.rm(oldPath, { force: true });
  } catch (error) {
    console.error("Could not remove a replaced private student document:", error.message);
  }
}

async function updateStudentProfileAndDocs(req, res, next) {
  const cv = req.files?.cv?.[0];
  const transcript = req.files?.transcript?.[0];
  let saved = false;

  try {
    const existingProfile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id },
    });

    const fields = normalizeProfileFields(req.body, existingProfile || {});
    let cvText = null;
    let cvValidation = null;
    if (cv) {
      try {
        cvText = await extractCvText(cv);
      } catch (error) {
        error.documentVerificationError = true;
        throw error;
      }
      cvValidation = validateCvContent(cvText, { minimumWordCount: 0 });
    }

    let transcriptText = null;
    let transcriptValidation = null;
    if (transcript) {
      try {
        transcriptText = await extractTranscriptText(transcript);
      } catch (error) {
        error.documentVerificationError = true;
        throw error;
      }
      transcriptValidation = validateTranscriptText(transcriptText);
    }

    let gpaMatchedInTranscript = existingProfile?.gpaMatchedInTranscript || false;
    if (transcript) {
      gpaMatchedInTranscript = matchGpaInTranscript(transcriptText, fields.gpa);
    } else if (existingProfile?.transcriptStorageKey && fields.gpa !== existingProfile.gpa) {
      const oldTranscriptPath = resolveStoragePath(
        transcriptStorageDirectory,
        existingProfile.transcriptStorageKey
      );
      if (!oldTranscriptPath) throw new Error("The saved transcript is unavailable for GPA verification.");
      try {
        transcriptText = await extractTranscriptText({
          path: oldTranscriptPath,
          originalname: existingProfile.transcriptFileName || "transcript.pdf",
        });
      } catch (error) {
        error.documentVerificationError = true;
        throw error;
      }
      transcriptValidation = validateTranscriptText(transcriptText);
      gpaMatchedInTranscript = matchGpaInTranscript(transcriptText, fields.gpa);
    }

    const data = {
      ...fields,
      cvUrl: cv ? "/api/student/cv" : existingProfile?.cvUrl || null,
      cvStorageKey: cv ? cv.filename : existingProfile?.cvStorageKey || null,
      cvFileName: cv ? path.basename(cv.originalname) : existingProfile?.cvFileName || null,
      cvMimeType: cv ? cv.mimetype : existingProfile?.cvMimeType || null,
      isCvValidated: cv ? cvValidation.isValid : existingProfile?.isCvValidated || false,
      cvValidationNotes: cv
        ? cvValidation.reasons.join(" ")
        : existingProfile?.cvValidationNotes || null,
      transcriptUrl: transcript ? "/api/student/transcript" : existingProfile?.transcriptUrl || null,
      transcriptStorageKey: transcript
        ? transcript.filename
        : existingProfile?.transcriptStorageKey || null,
      transcriptFileName: transcript
        ? path.basename(transcript.originalname)
        : existingProfile?.transcriptFileName || null,
      transcriptMimeType: transcript
        ? transcript.mimetype
        : existingProfile?.transcriptMimeType || null,
      transcriptFileType: transcript
        ? ([".jpg", ".jpeg", ".png"].includes(path.extname(transcript.originalname).toLowerCase())
          ? "IMAGE"
          : "PDF")
        : existingProfile?.transcriptFileType || null,
      isTranscriptValidated: transcript
        ? transcriptValidation.isValid
        : transcriptValidation
          ? transcriptValidation.isValid
          : existingProfile?.isTranscriptValidated || false,
      gpaMatchedInTranscript,
      transcriptValidationNotes: transcriptValidation
        ? transcriptValidation.isValid
          ? null
          : "Blurry or unreadable document. Upload a clearer scan or photo of your transcript."
        : existingProfile?.transcriptValidationNotes || null,
    };

    const readiness = calculateProfileReadiness(data);
    data.profileCompletion = readiness.profileCompletion;
    data.isProfileComplete = readiness.profileCompletion === 100;

    const profile = await prisma.studentProfile.upsert({
      where: { userId: req.user.id },
      create: { userId: req.user.id, ...data },
      update: data,
    });
    saved = true;

    if (cv) {
      await removeReplacedFile(cvStorageDirectory, existingProfile?.cvStorageKey, cv.filename);
    }
    if (transcript) {
      await removeReplacedFile(
        transcriptStorageDirectory,
        existingProfile?.transcriptStorageKey,
        transcript.filename
      );
    }

    res.status(existingProfile ? 200 : 201).json({
      success: true,
      message: "Student profile and documents processed.",
      profile,
      readiness,
      verification: {
        cv: {
          isValidated: profile.isCvValidated,
          reasons: cvValidation?.reasons || [],
        },
        transcript: {
          isValidated: profile.isTranscriptValidated,
          gpaMatched: profile.gpaMatchedInTranscript,
          keywordMatches: transcriptValidation?.keywordMatches || [],
          message: profile.transcriptValidationNotes || (
            profile.gpaMatchedInTranscript
              ? "Verified and GPA matched."
              : profile.isTranscriptValidated
                ? "Uploaded. GPA mismatch flagged for provider review."
                : "Upload a clearer, readable transcript."
          ),
        },
      },
    });
  } catch (error) {
    if (!saved) {
      const cleanupResults = await Promise.allSettled([
        removeUpload(cv, cvStorageDirectory),
        removeUpload(transcript, transcriptStorageDirectory),
      ]);
      cleanupResults
        .filter((result) => result.status === "rejected")
        .forEach((result) => console.error("Could not clean up an uncommitted document:", result.reason.message));
    }
    if (error.message === "Preferred countries must be a JSON array." ||
        error.message === "Preferred countries must be a list of country names." ||
        error.message === "Choose a valid degree level." ||
        error.message === "GPA must be between 0.0 and 4.0." ||
        error.message === "Enter a valid graduation year.") {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error.documentVerificationError) {
      return res.status(422).json({
        success: false,
        message: error.message || "The uploaded documents could not be verified.",
      });
    }
    return next(error);
  }
}

async function sendStudentTranscript(req, res, next) {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id },
    });
    const filePath = resolveStoragePath(transcriptStorageDirectory, profile?.transcriptStorageKey);
    if (!filePath || !profile?.transcriptStorageKey) {
      return res.status(404).json({ success: false, message: "No transcript has been uploaded." });
    }
    res.set({
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
    return res.sendFile(filePath, {
      headers: {
        "Content-Type": profile.transcriptMimeType || "application/octet-stream",
        "Content-Disposition": "inline",
      },
    }, (error) => {
      if (!error || res.headersSent) return;
      if (error.statusCode === 404 || error.code === "ENOENT") {
        return res.status(404).json({ success: false, message: "Transcript file not found." });
      }
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

async function sendProviderApplicantTranscript(req, res, next) {
  try {
    const applicationId = Number(req.params.appId);
    if (!Number.isInteger(applicationId) || applicationId < 1) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { scholarship: { select: { organizerId: true } } },
    });
    if (!application || application.scholarship?.organizerId !== req.organizerProfile?.id) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: application.userId },
    });
    const filePath = resolveStoragePath(transcriptStorageDirectory, profile?.transcriptStorageKey);
    if (!filePath || !profile?.transcriptStorageKey) {
      return res.status(404).json({ success: false, message: "The applicant has no transcript upload." });
    }

    res.set({
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
    return res.sendFile(filePath, {
      headers: {
        "Content-Type": profile.transcriptMimeType || "application/octet-stream",
        "Content-Disposition": "inline",
      },
    }, (error) => {
      if (!error || res.headersSent) return;
      if (error.statusCode === 404 || error.code === "ENOENT") {
        return res.status(404).json({ success: false, message: "Transcript file not found." });
      }
      next(error);
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateStudentProfileAndDocs,
  sendStudentTranscript,
  sendProviderApplicantTranscript,
};
