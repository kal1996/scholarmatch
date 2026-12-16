const prisma = require("../utils/prisma");
const recordAdminActivity = require("../utils/adminActivity");

// ==========================================
// CREATE SCHOLARSHIP
// POST /api/organizer/scholarships
// ==========================================
async function createOrganizerScholarship(req, res, next) {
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
        message: "Organizer profile not found. Please create your profile first.",
      });
    }

    const {
      title,
      description,
      provider,
      country,
      degreeLevel,
      fieldOfStudy,
      minimumGPA,
      fundingAmount,
      fundingType,
      currency,
      deadline,
      eligibility,
      applicationURL,
      imageURL,
    } = req.body;

    if (!title || !description || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Title, description and deadline are required.",
      });
    }
    if (
      fundingType !== undefined &&
      fundingType !== null &&
      !["FULL_TUITION", "PARTIAL", "STIPEND_INCLUDED"].includes(fundingType)
    ) {
      return res.status(400).json({ success: false, message: "Invalid funding type." });
    }

    const scholarship = await prisma.scholarship.create({
      data: {
        title,
        description,
        provider: provider || organizer.orgName,
        country: country || null,
        degreeLevel: degreeLevel || null,
        fieldOfStudy: fieldOfStudy || null,
        minimumGPA:
          minimumGPA !== undefined && minimumGPA !== null
            ? Number(minimumGPA)
            : null,
        fundingAmount:
          fundingAmount !== undefined && fundingAmount !== null
            ? Number(fundingAmount)
            : null,
        fundingType: fundingType || null,
        currency: currency || null,
        deadline: new Date(deadline),
        eligibility: eligibility || null,
        applicationURL: applicationURL || null,
        imageURL: imageURL || null,
        isActive: req.body.isActive !== false,
        publicationStatus: req.body.publicationStatus || (req.body.isActive === false ? "DRAFT" : "APPROVED"),
        organizerId: organizer.id,
      },
      include: {
        organizer: {
          select: {
            id: true,
            orgName: true,
            country: true,
            website: true,
            verificationStatus: true,
          },
        },
      },
    });
    await recordAdminActivity(
      userId,
      "Submitted scholarship publication request",
      "Scholarship",
      scholarship.id,
      scholarship.title
    );

    res.status(201).json({
      success: true,
      message: "Scholarship created successfully.",
      scholarship: {
        ...scholarship,
        organizer: scholarship.organizer
          ? {
              ...scholarship.organizer,
              organizationName: scholarship.organizer.orgName,
            }
          : null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET ORGANIZER'S SCHOLARSHIPS
// GET /api/organizer/scholarships
// ==========================================
async function getOrganizerScholarships(req, res, next) {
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

    const scholarships = await prisma.scholarship.findMany({
      where: {
        organizerId: organizer.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: scholarships.length,
      scholarships,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET ONE ORGANIZER SCHOLARSHIP
// GET /api/organizer/scholarships/:id
// ==========================================
async function getOrganizerScholarshipById(req, res, next) {
  try {
    const userId = req.user.id;
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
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

    const scholarship = await prisma.scholarship.findFirst({
      where: {
        id: scholarshipId,
        organizerId: organizer.id,
      },
    });

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found.",
      });
    }

    res.status(200).json({
      success: true,
      scholarship,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// UPDATE SCHOLARSHIP
// PUT /api/organizer/scholarships/:id
// ==========================================
async function updateOrganizerScholarship(req, res, next) {
  try {
    const userId = req.user.id;
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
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

    const existingScholarship = await prisma.scholarship.findFirst({
      where: {
        id: scholarshipId,
        organizerId: organizer.id,
      },
    });

    if (!existingScholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found.",
      });
    }

    const {
      title,
      description,
      provider,
      country,
      degreeLevel,
      fieldOfStudy,
      minimumGPA,
      fundingAmount,
      fundingType,
      currency,
      deadline,
      eligibility,
      applicationURL,
      imageURL,
      isActive,
    } = req.body;

    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (provider !== undefined) updateData.provider = provider;
    if (country !== undefined) updateData.country = country;
    if (degreeLevel !== undefined) updateData.degreeLevel = degreeLevel;
    if (fieldOfStudy !== undefined) updateData.fieldOfStudy = fieldOfStudy;

    if (minimumGPA !== undefined) {
      updateData.minimumGPA =
        minimumGPA === null ? null : Number(minimumGPA);
    }

    if (fundingAmount !== undefined) {
      updateData.fundingAmount =
        fundingAmount === null ? null : Number(fundingAmount);
    }
    if (fundingType !== undefined) {
      if (
        fundingType !== null &&
        !["FULL_TUITION", "PARTIAL", "STIPEND_INCLUDED"].includes(fundingType)
      ) {
        return res.status(400).json({ success: false, message: "Invalid funding type." });
      }
      updateData.fundingType = fundingType;
    }

    if (currency !== undefined) updateData.currency = currency;

    if (deadline !== undefined) {
      updateData.deadline = new Date(deadline);
    }

    if (eligibility !== undefined) {
      updateData.eligibility = eligibility;
    }

    if (applicationURL !== undefined) {
      updateData.applicationURL = applicationURL;
    }

    if (imageURL !== undefined) {
      updateData.imageURL = imageURL;
    }

    if (isActive !== undefined) {
      updateData.isActive =
        isActive && existingScholarship.publicationStatus === "APPROVED";
    }

    if (
      existingScholarship.publicationStatus === "REJECTED" ||
      (existingScholarship.publicationStatus === "DRAFT" && isActive === true)
    ) {
      updateData.publicationStatus = "PENDING";
      updateData.isActive = false;
    }

    const scholarship = await prisma.scholarship.update({
      where: {
        id: scholarshipId,
      },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: "Scholarship updated successfully.",
      scholarship,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// DELETE / DEACTIVATE SCHOLARSHIP
// DELETE /api/organizer/scholarships/:id
// ==========================================
async function deleteOrganizerScholarship(req, res, next) {
  try {
    const userId = req.user.id;
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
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

    const existingScholarship = await prisma.scholarship.findFirst({
      where: {
        id: scholarshipId,
        organizerId: organizer.id,
      },
    });

    if (!existingScholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found.",
      });
    }

    const isPermanent = req.query.permanent === "true" || req.body?.permanent === true;

    if (isPermanent) {
      // Check if applications exist for this scholarship
      const appCount = await prisma.application.count({
        where: {
          scholarshipId,
        },
      });

      if (appCount > 0) {
        // Soft deactivate instead of failing cascade
        await prisma.scholarship.update({
          where: {
            id: scholarshipId,
          },
          data: {
            isActive: false,
          },
        });

        return res.status(200).json({
          success: true,
          deactivated: true,
          message:
            "Scholarship has existing student applications and was deactivated instead of permanently deleted to preserve student records.",
        });
      }

      await prisma.scholarship.delete({
        where: {
          id: scholarshipId,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Scholarship permanently deleted.",
      });
    }

    await prisma.scholarship.update({
      where: {
        id: scholarshipId,
      },
      data: {
        isActive: false,
      },
    });

    res.status(200).json({
      success: true,
      message: "Scholarship deactivated successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// DUPLICATE SCHOLARSHIP
// POST /api/organizer/scholarships/:id/duplicate
// ==========================================
async function duplicateOrganizerScholarship(req, res, next) {
  try {
    const userId = req.user.id;
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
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

    const source = await prisma.scholarship.findFirst({
      where: {
        id: scholarshipId,
        organizerId: organizer.id,
      },
    });

    if (!source) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found.",
      });
    }

    // New deadline defaults to 30 days from now if past
    let targetDeadline = source.deadline;
    if (new Date(source.deadline).getTime() < Date.now()) {
      const nextMonth = new Date();
      nextMonth.setDate(nextMonth.getDate() + 30);
      targetDeadline = nextMonth;
    }

    const duplicated = await prisma.scholarship.create({
      data: {
        title: `${source.title} (Copy)`,
        description: source.description,
        provider: source.provider,
        country: source.country,
        degreeLevel: source.degreeLevel,
        fieldOfStudy: source.fieldOfStudy,
        minimumGPA: source.minimumGPA,
        fundingAmount: source.fundingAmount,
        fundingType: source.fundingType,
        currency: source.currency,
        deadline: targetDeadline,
        eligibility: source.eligibility,
        applicationURL: source.applicationURL,
        imageURL: source.imageURL,
        isActive: false, // draft mode by default so provider can review
        publicationStatus: "DRAFT",
        organizerId: organizer.id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Scholarship duplicated successfully as draft.",
      scholarship: duplicated,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrganizerScholarship,
  getOrganizerScholarships,
  getOrganizerScholarshipById,
  updateOrganizerScholarship,
  deleteOrganizerScholarship,
  duplicateOrganizerScholarship,
};