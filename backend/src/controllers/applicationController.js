
const prisma = require("../utils/prisma");
const recordAdminActivity = require("../utils/adminActivity");
const { checkScholarshipEligibility } = require("../utils/eligibility");

// ==========================================
// STUDENT: Create an application
// POST /api/applications
// ==========================================
async function createApplication(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      scholarshipId,
      coverLetter,
      documentURL,
    } = req.body;

    if (!scholarshipId) {
      return res.status(400).json({
        success: false,
        message: "Scholarship ID is required.",
      });
    }

    const scholarship = await prisma.scholarship.findUnique({
      where: {
        id: Number(scholarshipId),
      },
    });

    if (!scholarship || !scholarship.isActive) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found or is no longer active.",
      });
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
    });
    const documents = await prisma.document.findMany({
      where: { studentId: userId },
    });
    const eligibility = checkScholarshipEligibility(profile, documents, scholarship);

    if (!eligibility.eligible) {
      return res.status(403).json({
        success: false,
        code: "ELIGIBILITY_CHECK_FAILED",
        message: "You cannot apply because some requirements are not met.",
        eligibility,
      });
    }

    const existingApplication = await prisma.application.findUnique({
      where: {
        userId_scholarshipId: {
          userId,
          scholarshipId: Number(scholarshipId),
        },
      },
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this scholarship.",
      });
    }

    const application = await prisma.application.create({
      data: {
        userId,
        scholarshipId: Number(scholarshipId),
        coverLetter: coverLetter || null,
        documentURL: documentURL || null,
      },
      include: {
        scholarship: true,
      },
    });
    await recordAdminActivity(
      userId,
      "Submitted scholarship application",
      "Application",
      application.id,
      `Scholarship ${application.scholarshipId}`
    );

    res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// STUDENT: Get my applications
// GET /api/applications
// ==========================================
async function getMyApplications(req, res, next) {
  try {
    const userId = req.user.id;

    const applications = await prisma.application.findMany({
      where: {
        userId,
      },
      include: {
        scholarship: true,
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// STUDENT: Get one application
// GET /api/applications/:id
// ==========================================
async function getApplicationById(req, res, next) {
  try {
    const userId = req.user.id;
    const applicationId = Number(req.params.id);

    if (Number.isNaN(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await prisma.application.findFirst({
      where: {
        id: applicationId,
        userId,
      },
      include: {
        scholarship: true,
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// STUDENT: Update / withdraw application
// PUT /api/applications/:id
// ==========================================
async function updateApplication(req, res, next) {
  try {
    const userId = req.user.id;
    const applicationId = Number(req.params.id);

    if (Number.isNaN(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const existingApplication = await prisma.application.findFirst({
      where: {
        id: applicationId,
        userId,
      },
    });

    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const {
      coverLetter,
      documentURL,
      status,
    } = req.body;

    const updateData = {};

    if (coverLetter !== undefined) {
      updateData.coverLetter = coverLetter;
    }

    if (documentURL !== undefined) {
      updateData.documentURL = documentURL;
    }

    // Students can only withdraw their application.
    if (status !== undefined) {
      if (status !== "WITHDRAWN") {
        return res.status(403).json({
          success: false,
          message: "Students can only withdraw an application.",
        });
      }

      updateData.status = "WITHDRAWN";
    }

    const application = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: updateData,
      include: {
        scholarship: true,
      },
    });
    res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// ADMIN: Get all applications
// GET /api/applications/admin/all
// ==========================================
async function getAllApplications(req, res, next) {
  try {
    const applications = await prisma.application.findMany({
      include: {
        scholarship: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            profile: true,
          },
        },
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// ADMIN: Update application status
// PUT /api/applications/admin/:id/status
// ==========================================
async function updateApplicationStatus(req, res, next) {
  try {
    const applicationId = Number(req.params.id);
    const { status } = req.body;

    if (Number.isNaN(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const allowedStatuses = [
      "PENDING",
      "UNDER_REVIEW",
      "ACCEPTED",
      "REJECTED",
      "WITHDRAWN",
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Use PENDING, UNDER_REVIEW, ACCEPTED, REJECTED, or WITHDRAWN.",
      });
    }

    const existingApplication = await prisma.application.findUnique({
      where: {
        id: applicationId,
      },
    });

    if (!existingApplication) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const application = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: {
        status,
      },
      include: {
        scholarship: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            profile: true,
          },
        },
      },
    });
    await recordAdminActivity(
      req.user.id,
      `Changed application status to ${status}`,
      "Application",
      applicationId,
      `Scholarship ${application.scholarshipId}`
    );

    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
}


module.exports = {
  createApplication,
  getMyApplications,
  getApplicationById,
  updateApplication,
  getAllApplications,
  updateApplicationStatus,
};

