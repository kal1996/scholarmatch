const prisma = require("../utils/prisma");
const recordAdminActivity = require("../utils/adminActivity");
const { checkScholarshipEligibility } = require("../utils/eligibility");

function serializeOrganizerName(scholarship) {
  if (!scholarship?.organizer) return scholarship;
  return {
    ...scholarship,
    organizer: {
      ...scholarship.organizer,
      organizationName: scholarship.organizer.orgName,
    },
  };
}

async function getScholarshipEligibility(req, res, next) {
  try {
    const scholarshipId = Number(req.params.id);
    const scholarship = await prisma.scholarship.findUnique({
      where: { id: scholarshipId },
    });
    if (!scholarship || !scholarship.isActive) {
      return res.status(404).json({ success: false, message: "Scholarship not found." });
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user.id },
    });
    const documents = await prisma.document.findMany({
      where: { studentId: req.user.id },
    });
    const eligibility = checkScholarshipEligibility(profile, documents, scholarship);
    res.json({ success: true, eligibility });
  } catch (error) {
    next(error);
  }
}

// GET /api/scholarships
// Supports optional filters: ?search=...&country=...&degreeLevel=...&fieldOfStudy=...&provider=...&organizerId=...
async function getScholarships(req, res, next) {
  try {
    const {
      search,
      q,
      country,
      degreeLevel,
      fieldOfStudy,
      minFunding,
      provider,
      organizerId,
    } = req.query;

    const searchTerm = (search || q || "").trim().toLowerCase();

    // Fetch active scholarships with associated organizer details
    let scholarships = await prisma.scholarship.findMany({
      where: {
        isActive: true,
      },
      include: {
        organizer: {
          select: {
            id: true,
            orgName: true,
            organizationType: true,
            country: true,
            description: true,
            website: true,
            verificationStatus: true,
          },
        },
      },
      orderBy: {
        deadline: "asc",
      },
    });
    scholarships = scholarships.filter(
      (scholarship) =>
        !scholarship.publicationStatus ||
        scholarship.publicationStatus === "APPROVED"
    );

    // Apply in-memory filtering if query parameters provided
    if (country) {
      const targetCountry = country.toLowerCase();
      scholarships = scholarships.filter(
        (s) => s.country && s.country.toLowerCase() === targetCountry
      );
    }

    if (degreeLevel) {
      const targetDegree = degreeLevel.toUpperCase();
      scholarships = scholarships.filter(
        (s) => s.degreeLevel && s.degreeLevel.toUpperCase() === targetDegree
      );
    }

    if (fieldOfStudy) {
      const targetField = fieldOfStudy.toLowerCase();
      scholarships = scholarships.filter(
        (s) => s.fieldOfStudy && s.fieldOfStudy.toLowerCase().includes(targetField)
      );
    }

    if (provider) {
      const targetProvider = provider.toLowerCase();
      scholarships = scholarships.filter(
        (s) =>
          (s.provider && s.provider.toLowerCase().includes(targetProvider)) ||
          (s.organizer?.orgName && s.organizer.orgName.toLowerCase().includes(targetProvider))
      );
    }

    if (organizerId) {
      const targetOrgId = Number(organizerId);
      if (!Number.isNaN(targetOrgId)) {
        scholarships = scholarships.filter((s) => s.organizerId === targetOrgId);
      }
    }

    if (minFunding) {
      const min = Number(minFunding);
      if (!Number.isNaN(min)) {
        scholarships = scholarships.filter(
          (s) => s.fundingAmount !== null && s.fundingAmount >= min
        );
      }
    }

    if (searchTerm) {
      scholarships = scholarships.filter(
        (s) =>
          (s.title && s.title.toLowerCase().includes(searchTerm)) ||
          (s.description && s.description.toLowerCase().includes(searchTerm)) ||
          (s.provider && s.provider.toLowerCase().includes(searchTerm)) ||
          (s.fieldOfStudy && s.fieldOfStudy.toLowerCase().includes(searchTerm)) ||
          (s.country && s.country.toLowerCase().includes(searchTerm)) ||
          (s.organizer?.orgName && s.organizer.orgName.toLowerCase().includes(searchTerm))
      );
    }

    res.status(200).json({
      success: true,
      count: scholarships.length,
      scholarships: scholarships.map(serializeOrganizerName),
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/scholarships/:id
async function getScholarshipById(req, res, next) {
  try {
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
      });
    }

    const scholarship = await prisma.scholarship.findUnique({
      where: {
        id: scholarshipId,
      },
      include: {
        organizer: {
          select: {
            id: true,
            orgName: true,
            organizationType: true,
            country: true,
            description: true,
            website: true,
            verificationStatus: true,
          },
        },
      },
    });

    if (
      !scholarship ||
      (scholarship.publicationStatus &&
        scholarship.publicationStatus !== "APPROVED")
    ) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found.",
      });
    }

    res.status(200).json({
      success: true,
      scholarship: serializeOrganizerName(scholarship),
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/scholarships
async function createScholarship(req, res, next) {
  try {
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
      categoryId,
      isActive,
    } = req.body;

    const providerName = provider || req.user?.name || "Global Scholarship Partner";

    if (!title || !description || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Title, description and deadline are required.",
      });
    }

    let organizerId = null;
    if (req.user?.id) {
      try {
        const organizer = await prisma.organizerProfile.findUnique({
          where: { userId: req.user.id },
        });
        if (organizer) {
          organizerId = organizer.id;
        }
      } catch (e) {
        // organizer profile lookup error ignored
      }
    }

    const scholarship = await prisma.scholarship.create({
      data: {
        title,
        description,
        provider: providerName,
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
        categoryId: categoryId ? Number(categoryId) : null,
        organizerId,
        isActive: isActive !== false,
        publicationStatus: isActive === false ? "DRAFT" : "APPROVED",
      },
      include: {
        organizer: {
          select: {
            id: true,
            orgName: true,
            organizationType: true,
            country: true,
            description: true,
            website: true,
            verificationStatus: true,
          },
        },
      },
    });

    if (req.user?.id && req.user?.role === "ADMIN") {
      await recordAdminActivity(
        req.user.id,
        "Created scholarship",
        "Scholarship",
        scholarship.id,
        scholarship.title
      ).catch(() => {});
    }

    res.status(201).json({
      success: true,
      message: "Scholarship created successfully.",
      scholarship: serializeOrganizerName(scholarship),
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/scholarships/:id
async function updateScholarship(req, res, next) {
  try {
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
      });
    }

    const existingScholarship = await prisma.scholarship.findUnique({
      where: {
        id: scholarshipId,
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
      publicationStatus,
      categoryId,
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

    if (currency !== undefined) {
      updateData.currency = currency;
    }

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

    if (publicationStatus !== undefined) {
      if (!["DRAFT", "PENDING", "APPROVED", "REJECTED"].includes(publicationStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid scholarship publication status.",
        });
      }
      updateData.publicationStatus = publicationStatus;
      if (publicationStatus !== "APPROVED") updateData.isActive = false;
    }

    if (categoryId !== undefined) {
      updateData.categoryId = categoryId === null ? null : Number(categoryId);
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
    await recordAdminActivity(req.user.id, "Updated scholarship", "Scholarship", scholarshipId, scholarship.title);

    res.status(200).json({
      success: true,
      message: "Scholarship updated successfully.",
      scholarship,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/scholarships/:id
async function deleteScholarship(req, res, next) {
  try {
    const scholarshipId = Number(req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
      });
    }

    const scholarship = await prisma.scholarship.findUnique({
      where: {
        id: scholarshipId,
      },
    });

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found.",
      });
    }

    const isPermanent =
      req.query.permanent === "true" || req.body?.permanent === true;

    if (isPermanent) {
      const appCount = await prisma.application.count({
        where: {
          scholarshipId,
        },
      });

      if (appCount > 0) {
        await prisma.scholarship.update({
          where: {
            id: scholarshipId,
          },
          data: {
            isActive: false,
          },
        });
        await recordAdminActivity(
          req.user.id,
          "Deactivated scholarship (applications exist)",
          "Scholarship",
          scholarshipId,
          scholarship.title
        ).catch(() => {});

        return res.status(200).json({
          success: true,
          deactivated: true,
          message:
            "Scholarship has existing student applications and was deactivated instead of permanently deleted to preserve records.",
        });
      }

      await prisma.scholarship.delete({
        where: {
          id: scholarshipId,
        },
      });
      await recordAdminActivity(
        req.user.id,
        "Deleted scholarship",
        "Scholarship",
        scholarshipId,
        scholarship.title
      ).catch(() => {});

      return res.status(200).json({
        success: true,
        deleted: true,
        message: "Scholarship deleted permanently.",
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
    await recordAdminActivity(req.user.id, "Deactivated scholarship", "Scholarship", scholarshipId, scholarship.title);

    res.status(200).json({
      success: true,
      message: "Scholarship deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getScholarships,
  getScholarshipById,
  getScholarshipEligibility,
  createScholarship,
  updateScholarship,
  deleteScholarship,
};
