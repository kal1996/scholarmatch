const prisma = require("../utils/prisma");
const { calculateScholarshipMatch } = require("../utils/scholarshipMatch");

// ==========================================
// GET /api/recommendations & GET /api/scholarships/recommended
// Get scholarships recommended for the logged-in student
// ==========================================
async function getRecommendations(req, res, next) {
  try {
    const userId = req.user.id;

    const profile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
    });

    const hasAcademicProfile = Boolean(
      profile &&
        (profile.gpa !== null && profile.gpa !== undefined ||
          profile.degreeLevel ||
          profile.major ||
          profile.targetCountry ||
          profile.destinationPreference ||
          profile.country)
    );

    if (!hasAcademicProfile) {
      return res.status(200).json({
        success: true,
        profileIncomplete: true,
        count: 0,
        recommendations: [],
      });
    }

    const scholarships = await prisma.scholarship.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        deadline: "asc",
      },
    });

    const approvedScholarships = scholarships.filter(
      (s) => !s.publicationStatus || s.publicationStatus === "APPROVED"
    );

    const recommendations = [];

    for (const scholarship of approvedScholarships) {
      if (new Date(scholarship.deadline) < new Date()) {
        continue;
      }

      const match = calculateScholarshipMatch(profile, scholarship);
      if (!match.eligible) continue;

      recommendations.push({
        scholarship,
        score: match.score,
        reasons: match.reasons,
      });
    }

    recommendations.sort((a, b) => b.score - a.score);

    res.status(200).json({
      success: true,
      profileIncomplete: false,
      count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getRecommendations,
};
