const prisma = require("../utils/prisma");

const {
  hashPassword,
  comparePassword,
} = require("../utils/password");

const {
  registerSchema,
  loginSchema,
} = require("../validators/authValidator");

const { generateToken } = require("../utils/jwt");
const recordAdminActivity = require("../utils/adminActivity");

// ==========================================
// STUDENT REGISTRATION
// POST /api/auth/register
// ==========================================
async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "STUDENT",
        faydaId: data.faydaId || null,
      },
    });

    // Auto-create initial student profile so profile queries immediately succeed
    try {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
        },
      });
    } catch (_) {
      // Continue even if profile creation was handled
    }

    await recordAdminActivity(user.id, "Registered student account", "User", user.id, user.email);
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: "Student registration successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        faydaId: user.faydaId || data.faydaId || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// ORGANIZER REGISTRATION
// POST /api/auth/register-organizer
// ==========================================
async function registerOrganizer(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    if (!data.orgName?.trim()) {
      return res.status(400).json({
        success: false,
        field: "orgName",
        message: "Organization name is required.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "ORGANIZER",
        faydaId: data.faydaId || null,
      },
    });

    await prisma.organizerProfile.create({
      data: {
        userId: user.id,
        orgName: data.orgName,
        officialEmail: data.officialEmail,
        website: data.website,
        isTrustedDomain: req.providerDomainVerification?.isTrustedDomain === true,
        verificationStatus: "PENDING",
        isVerified: false,
      },
    });

    await recordAdminActivity(user.id, "Registered provider account", "User", user.id, user.email);
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: "Organizer registration successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        faydaId: user.faydaId || data.faydaId || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// RECOMMENDER REGISTRATION
// POST /api/auth/register-recommender
// ==========================================
async function registerRecommender(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: "RECOMMENDER",
        faydaId: data.faydaId || null,
      },
    });

    await recordAdminActivity(
      user.id,
      "Registered recommender account",
      "User",
      user.id,
      user.email
    );
    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: "Recommender registration successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        faydaId: user.faydaId || data.faydaId || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================
async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "This account has been deactivated. Contact an administrator.",
      });
    }

    const passwordIsValid = await comparePassword(
      data.password,
      user.password
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        faydaId: user.faydaId || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// ==========================================
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string") {
      return res.status(400).json({ success: false, message: "Valid email address is required." });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      // Don't disclose account existence for security, return positive message
      return res.json({
        success: true,
        message: "If an account exists with that email, a password reset link has been dispatched.",
      });
    }

    // In local/demo mode, issue reset instructions with a demo token
    const resetToken = Buffer.from(`${user.id}:${Date.now()}`).toString("base64");

    await recordAdminActivity(
      user.id,
      "Requested password reset",
      "User",
      user.id,
      user.email
    );

    res.json({
      success: true,
      message: "A password reset link and verification code have been generated.",
      resetToken,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// RESET PASSWORD
// POST /api/auth/reset-password
// ==========================================
async function resetPassword(req, res, next) {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Email and a secure new password (min 6 characters) are required.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "User account not found." });
    }

    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await recordAdminActivity(
      user.id,
      "Reset account password",
      "User",
      user.id,
      user.email
    );

    res.json({
      success: true,
      message: "Your password has been successfully updated. You can now log in.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  registerOrganizer,
  registerRecommender,
  login,
  forgotPassword,
  resetPassword,
};
