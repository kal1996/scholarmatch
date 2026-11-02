const prisma = require("../utils/prisma");

// GET /api/scholarships
// Supports optional filters: ?search=...&country=...&degreeLevel=...&fieldOfStudy=...
async function getScholarships(req, res, next) {
  try {
    const { search, q, country, degreeLevel, fieldOfStudy, minFunding } = req.query;

    const searchTerm = (search || q || "").trim().toLowerCase();

    // Fetch active scholarships
    let scholarships = await prisma.scholarship.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        deadline: "asc",
      },
    });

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
          (s.country && s.country.toLowerCase().includes(searchTerm))
      );
    }

    res.status(200).json({
      success: true,
      count: scholarships.length,
      scholarships,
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
    } = req.body;

    if (!title || !description || !provider || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Title, description, provider and deadline are required.",
      });
    }

    const scholarship = await prisma.scholarship.create({
      data: {
        title,
        description,
        provider,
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
      message: "Scholarship deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getScholarships,
  getScholarshipById,
  createScholarship,
  updateScholarship,
  deleteScholarship,
};
