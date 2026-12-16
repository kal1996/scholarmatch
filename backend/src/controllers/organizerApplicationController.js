const prisma = require("../utils/prisma");
const recordAdminActivity = require("../utils/adminActivity");
const { calculateScholarshipMatch } = require("../utils/scholarshipMatch");

function providerProfileForApplication(profile, applicationId) {
  if (!profile) return profile;
  const { cvStorageKey, transcriptStorageKey, ...safeProfile } = profile;
  return {
    ...safeProfile,
    cvUrl: profile.isCvValidated
      ? `/api/provider/applications/${applicationId}/cv`
      : null,
    transcriptUrl: transcriptStorageKey
      ? `/api/provider/applications/${applicationId}/transcript`
      : null,
  };
}

// GET APPLICATIONS FOR ORGANIZER'S SCHOLARSHIPS
async function getOrganizerApplications(req, res, next) {
  try {
    const userId = req.user.id;

    const organizer = await prisma.organizerProfile.findUnique({
      where: { userId },
    });

    if (!organizer) {
      return res.status(404).json({
        success: false,
        message: "Organizer profile not found.",
      });
    }

    const applications = await prisma.application.findMany({
      where: {
        scholarship: {
          organizerId: organizer.id,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true,
          },
        },
        scholarship: true,
        evaluations: true,
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    const applicantResults = applications.map((application) => {
      const match = calculateScholarshipMatch(
        application.user?.profile || {},
        application.scholarship || {}
      );
      return {
        ...application,
        matchScore: match.score,
        matchReasons: match.reasons,
        user: application.user
          ? {
              ...application.user,
              profile: providerProfileForApplication(
                application.user.profile,
                application.id
              ),
            }
          : application.user,
      };
    });

    res.status(200).json({
      success: true,
      count: applicantResults.length,
      applications: applicantResults,
    });
  } catch (error) {
    next(error);
  }
}

async function getScholarshipApplicants(req, res, next) {
  try {
    const scholarshipId = Number(req.params.id);
    if (!Number.isInteger(scholarshipId) || scholarshipId < 1) {
      return res.status(400).json({ success: false, message: "Invalid scholarship ID." });
    }

    const organizer = req.organizerProfile || await prisma.organizerProfile.findUnique({
      where: { userId: req.user.id },
    });
    const scholarship = await prisma.scholarship.findUnique({
      where: { id: scholarshipId },
    });
    if (!organizer || !scholarship || scholarship.organizerId !== organizer.id) {
      return res.status(404).json({ success: false, message: "Scholarship not found." });
    }

    const applications = await prisma.application.findMany({
      where: { scholarshipId },
      include: {
        user: {
          select: { id: true, name: true, email: true, profile: true },
        },
        scholarship: true,
      },
      orderBy: { appliedAt: "desc" },
    });
    const applicants = applications.map((application) => {
      const match = calculateScholarshipMatch(
        application.user?.profile || {},
        scholarship
      );
      return {
        ...application,
        matchScore: match.score,
        matchReasons: match.reasons,
        user: application.user
          ? {
              ...application.user,
              profile: providerProfileForApplication(
                application.user.profile,
                application.id
              ),
            }
          : application.user,
      };
    });

    return res.json({
      success: true,
      count: applicants.length,
      scholarship,
      applicants,
    });
  } catch (error) {
    next(error);
  }
}

// GET DETAILED APPLICATION WITH ATTACHED DOCUMENTS & LETTERS
async function getApplicationDetails(req, res, next) {
  try {
    const userId = req.user.id;
    const applicationId = Number(req.params.id);

    const organizer = await prisma.organizerProfile.findUnique({
      where: { userId },
    });

    if (!organizer) {
      return res.status(404).json({ success: false, message: "Organizer profile not found." });
    }

    const application = await prisma.application.findFirst({
      where: {
        id: applicationId,
        scholarship: { organizerId: organizer.id },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            faydaId: true,
            profile: true,
          },
        },
        scholarship: true,
        evaluations: true,
      },
    });

    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }
    if (application.user?.profile) {
      application.user.profile = providerProfileForApplication(
        application.user.profile,
        application.id
      );
    }

    // Fetch student's documents
    const documents = (await prisma.document.findMany({
      where: { studentId: application.userId },
    })).filter((document) => document.documentType !== "CURRICULUM_VITAE");

    // Fetch confidential recommendation letters submitted for this student & scholarship
    const recommendationLetters = await prisma.recommendationLetter.findMany({
      where: {
        studentId: application.userId,
        scholarshipId: application.scholarshipId,
      },
      include: {
        recommender: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.json({
      success: true,
      application: {
        ...application,
        matchScore: calculateScholarshipMatch(
          application.user?.profile || {},
          application.scholarship || {}
        ).score,
      },
      documents,
      recommendationLetters,
    });
  } catch (error) {
    next(error);
  }
}

const ALLOWED_STATUSES = [
  "PENDING",
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "MORE_INFO_REQUIRED",
  "ACCEPTED",
  "APPROVED",
  "REJECTED",
  "WITHDRAWN",
];

// UPDATE APPLICATION STATUS
async function updateOrganizerApplicationStatus(req, res, next) {
  try {
    const userId = req.user.id;
    const applicationId = Number(req.params.id);
    const { status, notes, feedback, reviewNotes, providerFeedback } = req.body;

    if (Number.isNaN(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const normalizedStatus = typeof status === "string" ? status.trim().toUpperCase() : status;

    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const organizer = await prisma.organizerProfile.findUnique({
      where: { userId },
    });

    if (!organizer) {
      return res.status(404).json({
        success: false,
        message: "Organizer profile not found.",
      });
    }

    const application = await prisma.application.findFirst({
      where: {
        id: applicationId,
        scholarship: { organizerId: organizer.id },
      },
      include: { scholarship: true },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const updateData = { status: normalizedStatus };
    const finalNotes = providerFeedback ?? notes ?? feedback ?? reviewNotes;
    if (finalNotes !== undefined) {
      if (typeof finalNotes !== "string" || finalNotes.length > 4000) {
        return res.status(400).json({
          success: false,
          message: "Provider feedback must be a string of 4,000 characters or fewer.",
        });
      }
      updateData.feedback = finalNotes;
      updateData.providerFeedback = finalNotes;
    }
    if (["ACCEPTED", "APPROVED", "REJECTED"].includes(normalizedStatus)) {
      updateData.decisionDate = new Date();
    }

    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true,
          },
        },
        scholarship: true,
      },
    });

    // Notify student
    try {
      let notifTitle = "Application Status Updated";
      let notifType = "INFO";
      if (["ACCEPTED", "APPROVED"].includes(normalizedStatus)) {
        notifTitle = "Scholarship Application Approved!";
        notifType = "SUCCESS";
      } else if (normalizedStatus === "REJECTED") {
        notifTitle = "Application Decision Update";
        notifType = "WARNING";
      } else if (normalizedStatus === "MORE_INFO_REQUIRED") {
        notifTitle = "More Information Required";
        notifType = "WARNING";
      }

      await prisma.notification.create({
        data: {
          userId: application.userId,
          title: notifTitle,
          message: `Your application for "${application.scholarship.title}" is now ${normalizedStatus.replace(/_/g, " ")}. ${finalNotes ? `Notes: ${finalNotes}` : ""}`,
          type: notifType,
          link: "/student/applications",
        },
      });
    } catch (_) {}

    await recordAdminActivity(
      userId,
      `Application status set to ${normalizedStatus}`,
      "Application",
      applicationId,
      `Student ID: ${application.userId}`
    );

    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application: updatedApplication,
    });
  } catch (error) {
    next(error);
  }
}

// EVALUATE APPLICATION (SCORE RUBRICS & DECISION)
async function evaluateApplication(req, res, next) {
  try {
    const userId = req.user.id;
    const applicationId = Number(req.params.id);
    const {
      scoreAcademic,
      scoreNeed,
      scoreLeadership,
      overallScore,
      comments,
      recommendationStatus,
      decision,
    } = req.body;

    const organizer = await prisma.organizerProfile.findUnique({
      where: { userId },
    });

    if (!organizer) {
      return res.status(404).json({ success: false, message: "Organizer profile not found." });
    }

    const application = await prisma.application.findFirst({
      where: {
        id: applicationId,
        scholarship: { organizerId: organizer.id },
      },
      include: { scholarship: true },
    });

    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    const academicNum = Number(scoreAcademic) || 0;
    const needNum = Number(scoreNeed) || 0;
    const leadershipNum = Number(scoreLeadership) || 0;
    const computedOverall =
      overallScore !== undefined && overallScore !== null && !Number.isNaN(Number(overallScore))
        ? Number(overallScore)
        : Number(((academicNum + needNum + leadershipNum) / 3).toFixed(1));

    const evaluation = await prisma.evaluation.create({
      data: {
        applicationId,
        evaluatorId: userId,
        scoreAcademic: academicNum,
        scoreNeed: needNum,
        scoreLeadership: leadershipNum,
        overallScore: computedOverall,
        comments: comments || null,
        recommendationStatus: recommendationStatus || "RECOMMENDED",
      },
    });

    // Update application status if decision provided
    if (decision) {
      const updateData = { status: decision };
      if (comments) updateData.feedback = comments;
      if (["ACCEPTED", "APPROVED", "REJECTED"].includes(decision)) updateData.decisionDate = new Date();

      await prisma.application.update({
        where: { id: applicationId },
        data: updateData,
      });

      // Send student notification
      try {
        await prisma.notification.create({
          data: {
            userId: application.userId,
            title: `Application Decision: ${decision.replace(/_/g, " ")}`,
            message: `Evaluation completed for "${application.scholarship.title}". Decision: ${decision}. ${comments ? `Feedback: ${comments}` : ""}`,
            type: ["ACCEPTED", "APPROVED"].includes(decision) ? "SUCCESS" : "INFO",
            link: "/student/applications",
          },
        });
      } catch (_) {}
    }

    await recordAdminActivity(
      userId,
      "Submitted applicant evaluation",
      "Evaluation",
      evaluation.id,
      `Application #${applicationId}`
    );

    res.json({
      success: true,
      message: "Applicant evaluation recorded successfully.",
      evaluation,
    });
  } catch (error) {
    next(error);
  }
}

// BULK UPDATE APPLICATION STATUS
async function bulkUpdateOrganizerApplicationStatus(req, res, next) {
  try {
    const userId = req.user.id;
    const { applicationIds, status } = req.body;

    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No application IDs provided.",
      });
    }

    const normalizedStatus = typeof status === "string" ? status.trim().toUpperCase() : status;
    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const organizer = await prisma.organizerProfile.findUnique({
      where: { userId },
    });

    if (!organizer) {
      return res.status(404).json({
        success: false,
        message: "Organizer profile not found.",
      });
    }

    const updateData = { status: normalizedStatus };
    if (["ACCEPTED", "APPROVED", "REJECTED"].includes(normalizedStatus)) {
      updateData.decisionDate = new Date();
    }

    const updatedApplications = [];
    for (const rawId of applicationIds) {
      const appId = Number(rawId);
      if (Number.isNaN(appId)) continue;

      try {
        const owned = await prisma.application.findFirst({
          where: {
            id: appId,
            scholarship: { organizerId: organizer.id },
          },
        });
        if (!owned) continue;

        const updated = await prisma.application.update({
          where: { id: appId },
          data: updateData,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profile: true,
              },
            },
            scholarship: true,
            evaluations: true,
          },
        });
        updatedApplications.push(updated);
      } catch (_) {}
    }

    res.status(200).json({
      success: true,
      message: `Updated ${updatedApplications.length} applications to ${normalizedStatus}.`,
      count: updatedApplications.length,
      updatedCount: updatedApplications.length,
      applications: updatedApplications,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOrganizerApplications,
  getScholarshipApplicants,
  getApplicationDetails,
  updateOrganizerApplicationStatus,
  evaluateApplication,
  bulkUpdateOrganizerApplicationStatus,
};
