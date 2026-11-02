const prisma = require("../utils/prisma");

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

    const scholarship = await prisma.scholarship.create({
      data: {
        title,
        description,
        provider: provider || organizer.organizationName,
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
        currency: currency || null,
        deadline: new Date(deadline),
        eligibility: eligibility || null,
        applicationURL: applicationURL || null,
        imageURL: imageURL || null,
        organizerId: organizer.id,
      },
      include: {
        organizer: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Scholarship created successfully.",
      scholarship,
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
      updateData.isActive = isActive;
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

module.exports = {
  createOrganizerScholarship,
  getOrganizerScholarships,
  getOrganizerScholarshipById,
  updateOrganizerScholarship,
  deleteOrganizerScholarship,
};