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

    // Auto-create initial organizer profile with organization name set to user name
    try {
      await prisma.organizerProfile.create({
        data: {
          userId: user.id,
          organizationName: data.name,
          contactEmail: data.email,
        },
      });
    } catch (_) {
      // Continue even if profile creation was handled
    }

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

module.exports = {
  register,
  registerOrganizer,
  login,
};
