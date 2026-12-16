const prisma = require("../utils/prisma");
const recordAdminActivity = require("../utils/adminActivity");

// GET /api/recommenders - Public/authenticated directory of lecturers
async function listRecommenderDirectory(req, res, next) {
  try {
    const users = await prisma.user.findMany({
      where: { role: "RECOMMENDER", isActive: true },
      include: { recommenderProfile: true },
      orderBy: { name: "asc" },
    });

    const directory = users.map((u) => {
      const p = u.recommenderProfile || {};
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        avatar: u.avatar,
        title: p.title || "Dr.",
        institution: p.institution || "Addis Ababa University",
        department: p.department || "Faculty of Science & Technology",
        designation: p.designation || "Lecturer / Advisor",
        specialization: p.specialization || "Computer Systems & Engineering",
        bio: p.bio || null,
        officePhone: p.officePhone || null,
      };
    });

    res.json({
      success: true,
      count: directory.length,
      recommenders: directory,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/recommenders/profile - Get current recommender's profile
async function getRecommenderProfile(req, res, next) {
  try {
    const userId = req.user.id;
    let profile = await prisma.recommenderProfile.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!profile) {
      profile = await prisma.recommenderProfile.create({
        data: {
          userId,
          title: "Dr.",
          institution: "Addis Ababa University",
          department: "Computer Science & Engineering",
          designation: "Associate Professor",
        },
        include: { user: true },
      });
    }

    res.json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/recommenders/profile - Update current recommender's profile
async function updateRecommenderProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      name,
      title,
      institution,
      department,
      designation,
      specialization,
      officePhone,
      officeLocation,
      bio,
    } = req.body;

    if (name) {
      await prisma.user.update({
        where: { id: userId },
        data: { name: name.trim() },
      });
    }

    const updated = await prisma.recommenderProfile.upsert({
      where: { userId },
      create: {
        userId,
        title: title || "Dr.",
        institution: institution || "Addis Ababa University",
        department: department || "Computer Science",
        designation: designation || "Lecturer",
        specialization: specialization || null,
        officePhone: officePhone || null,
        officeLocation: officeLocation || null,
        bio: bio || null,
      },
      update: {
        title,
        institution,
        department,
        designation,
        specialization,
        officePhone,
        officeLocation,
        bio,
      },
      include: { user: true },
    });

    await recordAdminActivity(userId, "Updated academic profile", "RecommenderProfile", updated.id);

    res.json({
      success: true,
      message: "Academic profile updated successfully.",
      profile: updated,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/recommenders/stats - Recommender dashboard stats
async function getRecommenderStats(req, res, next) {
  try {
    const recommenderId = req.user.id;

    const requests = await prisma.recommendationRequest.findMany({
      where: { recommenderId },
    });

    const pending = requests.filter((r) => r.status === "PENDING").length;
    const accepted = requests.filter((r) => r.status === "ACCEPTED").length;
    const submitted = requests.filter((r) => r.status === "SUBMITTED").length;
    const declined = requests.filter((r) => r.status === "DECLINED").length;

    res.json({
      success: true,
      stats: {
        totalRequests: requests.length,
        pending,
        accepted,
        submitted,
        declined,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/recommenders/letters - Submitted letters list
async function getSubmittedLetters(req, res, next) {
  try {
    const recommenderId = req.user.id;
    const letters = await prisma.recommendationLetter.findMany({
      where: { recommenderId },
      include: {
        student: true,
      },
      orderBy: { submittedAt: "desc" },
    });

    res.json({
      success: true,
      count: letters.length,
      letters,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listRecommenderDirectory,
  getRecommenderProfile,
  updateRecommenderProfile,
  getRecommenderStats,
  getSubmittedLetters,
};
