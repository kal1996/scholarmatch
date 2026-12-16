
const prisma = require("../utils/prisma");

// ==========================================
// STUDENT: Save a scholarship
// POST /api/saved-scholarships  &  POST /api/scholarships/:id/save
// ==========================================
async function saveScholarship(req, res, next) {
  try {
    const userId = req.user.id;
    const rawId = req.params.id || req.body?.scholarshipId;

    if (!rawId) {
      return res.status(400).json({
        success: false,
        message: "Scholarship ID is required.",
      });
    }

    const id = Number(rawId);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
      });
    }

    const scholarship = await prisma.scholarship.findUnique({
      where: {
        id,
      },
    });

    if (!scholarship || !scholarship.isActive) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found or is no longer active.",
      });
    }

    const existingSavedScholarship =
      await prisma.savedScholarship.findUnique({
        where: {
          userId_scholarshipId: {
            userId,
            scholarshipId: id,
          },
        },
      });

    if (existingSavedScholarship) {
      return res.status(409).json({
        success: false,
        message: "Scholarship is already saved.",
      });
    }

    const savedScholarship = await prisma.savedScholarship.create({
      data: {
        userId,
        scholarshipId: id,
      },
      include: {
        scholarship: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Scholarship saved successfully.",
      savedScholarship,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// STUDENT: Get saved scholarships
// GET /api/saved-scholarships
// ==========================================
async function getSavedScholarships(req, res, next) {
  try {
    const userId = req.user.id;

    const savedScholarships = await prisma.savedScholarship.findMany({
      where: {
        userId,
      },
      include: {
        scholarship: true,
      },
     orderBy: {
  createdAt: "desc",
},
    });

    res.status(200).json({
      success: true,
      count: savedScholarships.length,
      savedScholarships,
    });
  } catch (error) {
    next(error);
  }
}


// ==========================================
// STUDENT: Remove saved scholarship
// DELETE /api/saved-scholarships/:scholarshipId  &  DELETE /api/scholarships/:id/save
// ==========================================
async function removeSavedScholarship(req, res, next) {
  try {
    const userId = req.user.id;
    const scholarshipId = Number(req.params.scholarshipId || req.params.id);

    if (Number.isNaN(scholarshipId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid scholarship ID.",
      });
    }

    const savedScholarship =
      await prisma.savedScholarship.findUnique({
        where: {
          userId_scholarshipId: {
            userId,
            scholarshipId,
          },
        },
      });

    if (!savedScholarship) {
      return res.status(404).json({
        success: false,
        message: "Saved scholarship not found.",
      });
    }

    await prisma.savedScholarship.delete({
      where: {
        userId_scholarshipId: {
          userId,
          scholarshipId,
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Scholarship removed from saved list.",
    });
  } catch (error) {
    next(error);
  }
}


module.exports = {
  saveScholarship,
  getSavedScholarships,
  removeSavedScholarship,
};

