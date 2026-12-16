const prisma = require("../utils/prisma");
const { hashPassword, comparePassword } = require("../utils/password");

async function getProfile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        faydaId: true,
        profile: true,
        organizerProfile: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = req.user.id;
    const { name, email, faydaId } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (faydaId !== undefined) updateData.faydaId = faydaId ? String(faydaId).trim() : null;

    if (email !== undefined) {
      const trimmedEmail = email.trim().toLowerCase();
      // Check if email taken by someone else
      const existing = await prisma.user.findUnique({
        where: { email: trimmedEmail },
      });
      if (existing && existing.id !== userId) {
        return res.status(409).json({
          success: false,
          message: "Email is already taken by another account.",
        });
      }
      updateData.email = trimmedEmail;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    res.json({
      success: true,
      message: "Account details updated successfully.",
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        faydaId: updated.faydaId,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters long.",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect current password.",
      });
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    res.json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateUser,
  changePassword,
};
