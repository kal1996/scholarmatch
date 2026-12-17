const jwt = require("jsonwebtoken");

const JWT_SECRET =
  process.env.JWT_SECRET || "scholarmatch_super_secret_key_change_this";

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

function generateResetToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      purpose: "password-reset",
    },
    JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
}

function verifyResetToken(resetToken) {
  const payload = jwt.verify(resetToken, JWT_SECRET);
  if (payload.purpose !== "password-reset") {
    throw new Error("Invalid password reset token.");
  }
  return payload;
}

module.exports = {
  generateToken,
  generateResetToken,
  verifyResetToken,
};
