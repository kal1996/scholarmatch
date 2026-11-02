const prisma = require("../utils/prisma");

// ==========================================
// GET /api/recommendations
// Get scholarships recommended for the logged-in student
// ==========================================
async function getRecommendations(req, res, next) {
  try {
    const userId = req.user.id;

    // Get the student's profile (if any)
    const profile = await prisma.studentProfile.findUnique({
      where: {
        userId,
      },
    });

    // Get all active scholarships
    const scholarships = await prisma.scholarship.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        deadline: "asc",
      },
    });

    const recommendations = [];

    for (const scholarship of scholarships) {
      // Do not recommend scholarships whose deadline has passed
      if (new Date(scholarship.deadline) < new Date()) {
        continue;
      }

      // If student has no profile yet, provide featured recommendation scores
      if (!profile) {
        recommendations.push({
          scholarship,
          score: 65,
          reasons: [
            "Featured opportunity for all students",
            "Open for applications",
          ],
        });
        continue;
      }

      // GPA ELIGIBILITY CHECK: if student provided GPA and it's lower than required
      if (
        scholarship.minimumGPA !== null &&
        profile.gpa !== null &&
        profile.gpa !== undefined &&
        profile.gpa < scholarship.minimumGPA
      ) {
        continue;
      }

      let score = 20; // baseline score
      const reasons = [];

      // GPA MATCHING
      if (
        scholarship.minimumGPA === null ||
        profile.gpa === null ||
        profile.gpa === undefined ||
        profile.gpa >= scholarship.minimumGPA
      ) {
        score += 30;
        if (profile.gpa && scholarship.minimumGPA && profile.gpa >= scholarship.minimumGPA) {
          reasons.push("GPA requirement met");
        }
      }

      // DEGREE LEVEL MATCHING
      if (!scholarship.degreeLevel || !profile.degreeLevel) {
        score += 15;
      } else if (scholarship.degreeLevel === profile.degreeLevel) {
        score += 25;
        reasons.push("Degree level matches");
      }

      // FIELD OF STUDY MATCHING
      if (!scholarship.fieldOfStudy || !profile.major) {
        score += 10;
      } else if (
        scholarship.fieldOfStudy.toLowerCase().includes(profile.major.toLowerCase()) ||
        profile.major.toLowerCase().includes(scholarship.fieldOfStudy.toLowerCase())
      ) {
        score += 25;
        reasons.push("Field of study matches");
      }

      // COUNTRY MATCHING
      if (!scholarship.country || !profile.country) {
        score += 5;
      } else if (scholarship.country.toLowerCase() === profile.country.toLowerCase()) {
        score += 10;
        reasons.push("Country matches");
      }

      // Cap score at 100
      score = Math.min(score, 100);

      if (reasons.length === 0) {
        reasons.push("General student eligibility");
      }

      recommendations.push({
        scholarship,
        score,
        reasons,
      });
    }

    // SORT BY HIGHEST SCORE
    recommendations.sort((a, b) => b.score - a.score);

    res.status(200).json({
      success: true,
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
