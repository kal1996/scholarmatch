const prisma = require("../utils/prisma");

// ==========================================
// GET /api/profile
// Get the logged-in student's profile
// ==========================================
async function getMyProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const profile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            faydaId: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// POST /api/profile
// Create the logged-in student's profile
// ==========================================
async function createProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      phone,
      university,
      country,
      major,
      degreeLevel,
      gpa,
      graduationYear,
      language,
      skills,
      interests,
    } = req.body;

    const existingProfile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
    });

    if (existingProfile) {
      // If already exists, update smoothly instead of erroring with 409
      const updatedProfile = await prisma.studentProfile.update({
        where: {
          userId,
        },
        data: {
          phone: phone !== undefined ? phone : existingProfile.phone,
          university: university !== undefined ? university : existingProfile.university,
          country: country !== undefined ? country : existingProfile.country,
          major: major !== undefined ? major : existingProfile.major,
          degreeLevel: degreeLevel !== undefined ? degreeLevel : existingProfile.degreeLevel,
          gpa: gpa !== undefined ? (gpa === null ? null : Number(gpa)) : existingProfile.gpa,
          graduationYear: graduationYear !== undefined ? (graduationYear === null ? null : Number(graduationYear)) : existingProfile.graduationYear,
          language: language !== undefined ? language : existingProfile.language,
          skills: skills !== undefined ? skills : existingProfile.skills,
          interests: interests !== undefined ? interests : existingProfile.interests,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              faydaId: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: "Student profile updated successfully.",
        profile: updatedProfile,
      });
    }

    const profile = await prisma.studentProfile.create({
      data: {
        userId,
        phone: phone || null,
        university: university || null,
        country: country || null,
        major: major || null,
        degreeLevel: degreeLevel || null,
        gpa:
          gpa !== undefined && gpa !== null
            ? Number(gpa)
            : null,
        graduationYear:
          graduationYear !== undefined && graduationYear !== null
            ? Number(graduationYear)
            : null,
        language: language || null,
        skills: skills || null,
        interests: interests || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            faydaId: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Student profile created successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// PUT /api/profile
// Update or upsert the logged-in student's profile
// ==========================================
async function updateProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      phone,
      university,
      country,
      major,
      degreeLevel,
      gpa,
      graduationYear,
      language,
      skills,
      interests,
    } = req.body;

    const existingProfile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
    });

    // If profile does not exist yet, create it (upsert)
    if (!existingProfile) {
      const newProfile = await prisma.studentProfile.create({
        data: {
          userId,
          phone: phone || null,
          university: university || null,
          country: country || null,
          major: major || null,
          degreeLevel: degreeLevel || null,
          gpa: gpa !== undefined && gpa !== null ? Number(gpa) : null,
          graduationYear: graduationYear !== undefined && graduationYear !== null ? Number(graduationYear) : null,
          language: language || null,
          skills: skills || null,
          interests: interests || null,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              faydaId: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        message: "Student profile saved successfully.",
        profile: newProfile,
      });
    }

    const updateData = {};

    if (phone !== undefined) {
      updateData.phone = phone;
    }

    if (university !== undefined) {
      updateData.university = university;
    }

    if (country !== undefined) {
      updateData.country = country;
    }

    if (major !== undefined) {
      updateData.major = major;
    }

    if (degreeLevel !== undefined) {
      updateData.degreeLevel = degreeLevel;
    }

    if (gpa !== undefined) {
      updateData.gpa = gpa === null ? null : Number(gpa);
    }

    if (graduationYear !== undefined) {
      updateData.graduationYear =
        graduationYear === null
          ? null
          : Number(graduationYear);
    }

    if (language !== undefined) {
      updateData.language = language;
    }

    if (skills !== undefined) {
      updateData.skills = skills;
    }

    if (interests !== undefined) {
      updateData.interests = interests;
    }

    const profile = await prisma.studentProfile.update({
      where: {
        userId,
      },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            faydaId: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Student profile updated successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyProfile,
  createProfile,
  updateProfile,
};
