const prisma = require("../utils/prisma");
const recordAdminActivity = require("../utils/adminActivity");

const VALID_DOCUMENT_TYPES = [
  "ACADEMIC_TRANSCRIPT",
  "ENROLLMENT_CERTIFICATE",
  "CURRICULUM_VITAE",
  "PERSONAL_STATEMENT",
  "ACADEMIC_CERTIFICATE",
  "IDENTITY_DOCUMENT",
  "AWARDS_ACHIEVEMENTS",
  "FINANCIAL_NEED",
  "OTHER",
];

const VALID_STATUSES = [
  "UPLOADED",
  "PENDING_VERIFICATION",
  "VERIFIED",
  "REJECTED",
  "RESUBMISSION_REQUIRED",
];

// GET /api/documents - Get current student's documents
async function getMyDocuments(req, res, next) {
  try {
    const studentId = req.user.id;
    const documents = await prisma.document.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/documents - Upload or register a new document
async function uploadDocument(req, res, next) {
  try {
    const studentId = req.user.id;
    const uploadedFile = req.file;
    const {
      title,
      documentType,
      fileName,
      fileSize,
      mimeType,
      fileUrl,
    } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ success: false, message: "Document title is required." });
    }

    const type = VALID_DOCUMENT_TYPES.includes(documentType) ? documentType : "OTHER";
    if (type === "CURRICULUM_VITAE") {
      return res.status(400).json({
        success: false,
        message: "Upload CVs through the automated CV validation endpoint.",
      });
    }
    if (/\bcv\b|\bcurriculum vitae\b|\bresume\b/i.test(`${title} ${fileName || uploadedFile?.originalname || ""}`)) {
      return res.status(400).json({
        success: false,
        message: "CVs must use the automated CV validation endpoint.",
      });
    }
    const resolvedFileName = uploadedFile?.originalname || fileName || `${title.replace(/\s+/g, "_")}.pdf`;
    const resolvedMimeType = uploadedFile?.mimetype || mimeType || "application/pdf";
    const resolvedFileSize = uploadedFile
      ? `${(uploadedFile.size / 1024 / 1024).toFixed(2)} MB`
      : fileSize || "1.2 MB";
    const resolvedFileUrl = uploadedFile
      ? `${req.protocol}://${req.get("host")}/uploads/student-documents/${uploadedFile.filename}`
      : fileUrl || "https://example.com/docs/student_upload.pdf";

    const doc = await prisma.document.create({
      data: {
        studentId,
        title: title.trim(),
        documentType: type,
        fileName: resolvedFileName,
        fileSize: resolvedFileSize,
        mimeType: resolvedMimeType,
        fileUrl: resolvedFileUrl,
        status: "PENDING_VERIFICATION",
      },
    });

    // Notify admins / reviewers of new document
    try {
      await prisma.notification.create({
        data: {
          userId: 3, // Admin
          title: "New Document Uploaded",
          message: `${req.user.name} uploaded "${doc.title}" for verification.`,
          type: "INFO",
          link: "/admin/documents",
        },
      });
    } catch (_) {}

    await recordAdminActivity(
      studentId,
      "Uploaded document",
      "Document",
      doc.id,
      doc.title
    );

    res.status(201).json({
      success: true,
      message: "Document uploaded and submitted for verification.",
      document: doc,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/documents/:id - Student deletes a document
async function deleteDocument(req, res, next) {
  try {
    const studentId = req.user.id;
    const documentId = Number(req.params.id);

    const doc = await prisma.document.findUnique({ where: { id: documentId } });
    if (!doc || doc.studentId !== studentId) {
      return res.status(404).json({ success: false, message: "Document not found." });
    }

    await prisma.document.delete({ where: { id: documentId } });

    res.json({
      success: true,
      message: "Document removed successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/documents/admin/all - Admin / Reviewer gets all documents
async function getAllDocumentsAdmin(req, res, next) {
  try {
    const { status, type } = req.query;
    const where = {};
    if (status) where.status = status;
    if (type) where.documentType = type;

    const documents = await prisma.document.findMany({
      where,
      include: { student: true },
      orderBy: { createdAt: "desc" },
    });
    const reviewableDocuments = documents.filter(
      (document) => document.documentType !== "CURRICULUM_VITAE"
    );

    res.json({
      success: true,
      count: reviewableDocuments.length,
      documents: reviewableDocuments,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/documents/:id/verify - Admin verifies, rejects, or requests resubmission
async function verifyDocument(req, res, next) {
  try {
    const documentId = Number(req.params.id);
    const { status, verificationNotes } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid verification status." });
    }

    const doc = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: "Document not found." });
    }
    if (doc.documentType === "CURRICULUM_VITAE") {
      return res.status(400).json({
        success: false,
        message: "CVs are validated automatically and cannot be manually verified.",
      });
    }

    const updated = await prisma.document.update({
      where: { id: documentId },
      data: {
        status,
        verificationNotes: verificationNotes || null,
        verifiedById: req.user.id,
        verifiedAt: new Date(),
      },
    });

    // Notify the student
    try {
      let notifTitle = "Document Verified";
      let notifType = "SUCCESS";
      if (status === "REJECTED") {
        notifTitle = "Document Rejected";
        notifType = "WARNING";
      } else if (status === "RESUBMISSION_REQUIRED") {
        notifTitle = "Document Resubmission Required";
        notifType = "WARNING";
      }

      await prisma.notification.create({
        data: {
          userId: doc.studentId,
          title: notifTitle,
          message: `Your document "${doc.title}" status is now ${status.replace(/_/g, " ")}. ${verificationNotes ? `Feedback: ${verificationNotes}` : ""}`,
          type: notifType,
          link: "/student/documents",
        },
      });
    } catch (_) {}

    await recordAdminActivity(
      req.user.id,
      `Document verification status: ${status}`,
      "Document",
      doc.id,
      doc.title
    );

    res.json({
      success: true,
      message: `Document updated to ${status}.`,
      document: updated,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyDocuments,
  uploadDocument,
  deleteDocument,
  getAllDocumentsAdmin,
  verifyDocument,
};
