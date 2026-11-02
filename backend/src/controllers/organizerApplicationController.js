const prisma = require("../utils/prisma");

// GET APPLICATIONS FOR ORGANIZER'S SCHOLARSHIPS
async function getOrganizerApplications(req, res, next) {
  try {
    const userId = req.user.id;

    const organizer = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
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

// UPDATE APPLICATION STATUS
async function updateOrganizerApplicationStatus(req, res, next) {
  try {
    const userId = req.user.id;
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
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const organizer = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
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
        scholarship: {
          organizerId: organizer.id,
        },
      },
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    const updatedApplication = await prisma.application.update({
      where: {
        id: applicationId,
      },
      data: {
        status,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        scholarship: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application: updatedApplication,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOrganizerApplications,
  updateOrganizerApplicationStatus,
};