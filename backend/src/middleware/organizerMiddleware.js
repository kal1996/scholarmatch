const prisma = require("../utils/prisma");

function organizerOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authorized.",
    });
  }

  if (req.user.role !== "ORGANIZER") {
    return res.status(403).json({
      success: false,
      message: "Organizer access required.",
    });
  }

  next();
}

async function loadProviderProfile(req) {
  const profile = await prisma.organizerProfile.findUnique({
    where: { userId: req.user.id },
  });
  req.organizerProfile = profile;
  req.user.providerProfile = profile
    ? { ...profile, isVerified: profile.isVerified === true }
    : null;
  return profile?.isVerified === true;
}

async function requireVerifiedProvider(req, res, next) {
  try {
    if (!(await loadProviderProfile(req))) {
      return res.status(403).json({
        success: false,
        message: "Account pending Admin verification. Verify your organization before posting scholarships.",
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}

async function verifiedOrganizerOnly(req, res, next) {
  try {
    if (!(await loadProviderProfile(req))) {
      return res.status(403).json({
        success: false,
        message: "A verified provider account is required to review applicants.",
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  organizerOnly,
  requireVerifiedProvider,
  verifiedOrganizerOnly,
};