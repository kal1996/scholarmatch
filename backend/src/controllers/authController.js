const prisma = require("../utils/prisma");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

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
    const name = data.name.trim().replace(/\s+/g, " ");

    if (
      name.replace(/\s/g, "").length < 6 ||
      name.length > 100 ||
      !/^\p{L}+(?:\s\p{L}+)*$/u.test(name) ||
      /\s{2,}/.test(data.name)
    ) {
      return res.status(400).json({
        success: false,
        field: "name",
        message: "Enter a valid name with at least 6 letters and no digits or special characters.",
      });
    }

    if (
      data.password.length < 8 ||
      !/[A-Z]/.test(data.password) ||
      !/[a-z]/.test(data.password) ||
      !/\d/.test(data.password) ||
      !/[^A-Za-z0-9\s]/.test(data.password)
    ) {
      return res.status(400).json({
        success: false,
        field: "password",
        message: "Password must have 8+ characters, uppercase, lowercase, number, and special character.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: data.email.trim().toLowerCase(),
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
        name,
        email: data.email.trim().toLowerCase(),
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
        country: data.country || null,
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
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Valid email address is required." });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.json({
        success: true,
        message: "If an account exists with that email, a password reset link has been dispatched.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    const resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetPasswordToken, resetPasswordExpires },
    });

    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;
    console.log(`[Password Reset] ${user.email}: ${resetUrl}`);

    try {
      let transporter;

      if (process.env.EMAIL_HOST) {
        transporter = nodemailer.createTransport({
          host: process.env.EMAIL_HOST,
          port: Number(process.env.EMAIL_PORT || 587),
          secure: String(process.env.EMAIL_SECURE || "false") === "true",
          auth: process.env.EMAIL_USER
            ? { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
            : undefined,
        });
      } else if (process.env.ETHEREAL_USER && process.env.ETHEREAL_PASS) {
        transporter = nodemailer.createTransport({
          host: "smtp.ethereal.email",
          port: 587,
          secure: false,
          auth: { user: process.env.ETHEREAL_USER, pass: process.env.ETHEREAL_PASS },
        });
      } else {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: "smtp.ethereal.email",
          port: 587,
          secure: false,
          auth: { user: testAccount.user, pass: testAccount.pass },
        });
      }

      const info = await transporter.sendMail({
        from: process.env.EMAIL_FROM || "ScholarMatch <no-reply@scholarmatch.local>",
        to: user.email,
        subject: "ScholarMatch password reset",
        text: `Reset your password within 15 minutes: ${resetUrl}`,
        html: `<p>Reset your ScholarMatch password within 15 minutes.</p><p><a href="${resetUrl}">Reset Password</a></p>`,
      });

      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) console.log(`[Password Reset Email Preview] ${previewUrl}`);
    } catch (emailError) {
      console.warn(`[Password Reset] Email could not be sent: ${emailError.message}`);
    }

    await recordAdminActivity(
      user.id,
      "Requested password reset",
      "User",
      user.id,
      user.email
    );

    return res.json({
      success: true,
      message: "If an account exists with that email, a password reset link has been dispatched.",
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
    const { newPassword } = req.body;
    const resetToken = String(req.params?.token || "");

    if (!newPassword || newPassword.length < 8 || !resetToken) {
      return res.status(400).json({
        success: false,
        message: "Reset link and a secure new password (min 8 characters) are required.",
      });
    }

    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken,
        resetPasswordExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset link is invalid or has expired.",
      });
    }

    const hashedPassword = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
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

function oauthFrontendUrl() {
  return (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
}

function oauthApiUrl(req) {
  return (process.env.API_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");
}

function readOAuthCookie(req) {
  const cookies = String(req.headers.cookie || "").split(";").map((item) => item.trim());
  const cookie = cookies.find((item) => item.startsWith("oauth_state="));
  return cookie ? decodeURIComponent(cookie.slice("oauth_state=".length)) : "";
}

async function findOrCreateOAuthStudent(profile) {
  let user = await prisma.user.findUnique({ where: { email: profile.email } });
  if (!user) {
    const randomPassword = await hashPassword(crypto.randomBytes(32).toString("hex"));
    user = await prisma.user.create({
      data: {
        name: profile.name,
        email: profile.email,
        password: randomPassword,
        role: "STUDENT",
        avatar: profile.avatar || null,
        isEmailVerified: true,
      },
    });
    await prisma.studentProfile.create({ data: { userId: user.id } }).catch(() => {});
  }
  return user;
}

function oauthSuccessRedirect(res, user) {
  const token = generateToken(user);
  const params = new URLSearchParams({
    token,
    user: JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      faydaId: user.faydaId || null,
      avatar: user.avatar || null,
    }),
  });
  return res.redirect(`${oauthFrontendUrl()}/login?${params.toString()}`);
}

async function googleOAuthStart(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res.redirect(`${oauthFrontendUrl()}/login?oauth_error=${encodeURIComponent("Google login is not configured.")}`);
  }
  const state = crypto.randomBytes(24).toString("hex");
  res.setHeader("Set-Cookie", `oauth_state=${state}; HttpOnly; Path=/api/auth/oauth; SameSite=Lax; Max-Age=600`);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${oauthApiUrl(req)}/api/auth/oauth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

async function googleOAuthCallback(req, res, next) {
  try {
    if (req.query.state !== readOAuthCookie(req)) throw new Error("Invalid OAuth state.");
    const code = String(req.query.code || "");
    if (!code) throw new Error("Google did not return an authorization code.");

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${oauthApiUrl(req)}/api/auth/oauth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) throw new Error(tokenData.error_description || "Google authorization failed.");

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileResponse.json();
    if (!profile.email) throw new Error("Google account email is unavailable.");

    const user = await findOrCreateOAuthStudent({
      name: profile.name || profile.email.split("@")[0],
      email: profile.email.trim().toLowerCase(),
      avatar: profile.picture || null,
    });
    return oauthSuccessRedirect(res, user);
  } catch (error) {
    return res.redirect(`${oauthFrontendUrl()}/login?oauth_error=${encodeURIComponent(error.message || "Google login failed.")}`);
  }
}

async function githubOAuthStart(req, res) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return res.redirect(`${oauthFrontendUrl()}/login?oauth_error=${encodeURIComponent("GitHub login is not configured.")}`);
  }
  const state = crypto.randomBytes(24).toString("hex");
  res.setHeader("Set-Cookie", `oauth_state=${state}; HttpOnly; Path=/api/auth/oauth; SameSite=Lax; Max-Age=600`);
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${oauthApiUrl(req)}/api/auth/oauth/github/callback`,
    scope: "read:user user:email",
    state,
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}

async function githubOAuthCallback(req, res, next) {
  try {
    if (req.query.state !== readOAuthCookie(req)) throw new Error("Invalid OAuth state.");
    const code = String(req.query.code || "");
    if (!code) throw new Error("GitHub did not return an authorization code.");

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${oauthApiUrl(req)}/api/auth/oauth/github/callback`,
      }),
    });
    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) throw new Error(tokenData.error_description || "GitHub authorization failed.");

    const headers = { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/vnd.github+json", "User-Agent": "ScholarMatch" };
    const profileResponse = await fetch("https://api.github.com/user", { headers });
    const profile = await profileResponse.json();
    let email = profile.email;
    if (!email) {
      const emailsResponse = await fetch("https://api.github.com/user/emails", { headers });
      const emails = await emailsResponse.json();
      email = Array.isArray(emails) ? emails.find((item) => item.primary && item.verified)?.email : null;
    }
    if (!email) throw new Error("A verified GitHub email address is unavailable.");

    const user = await findOrCreateOAuthStudent({
      name: profile.name || profile.login || email.split("@")[0],
      email: email.trim().toLowerCase(),
      avatar: profile.avatar_url || null,
    });
    return oauthSuccessRedirect(res, user);
  } catch (error) {
    return res.redirect(`${oauthFrontendUrl()}/login?oauth_error=${encodeURIComponent(error.message || "GitHub login failed.")}`);
  }
}

module.exports = {
  register,
  registerOrganizer,
  registerRecommender,
  login,
  forgotPassword,
  resetPassword,
  googleOAuthStart,
  googleOAuthCallback,
  githubOAuthStart,
  githubOAuthCallback,
};
