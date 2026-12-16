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

module.exports = {
  generateToken,
};
