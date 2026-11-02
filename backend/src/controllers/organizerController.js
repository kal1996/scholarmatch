const prisma = require("../utils/prisma");

// ==========================================
// GET /api/organizer/profile
// Get organizer profile
// ==========================================
async function getOrganizerProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const profile = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Organizer profile not found.",
      });
    }

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// POST /api/organizer/profile
// Create organizer profile
// ==========================================
async function createOrganizerProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      organizationName,
      country,
      description,
      website,
      contactEmail,
      phone,
    } = req.body;

    if (!organizationName) {
      return res.status(400).json({
        success: false,
        message: "Organization name is required.",
      });
    }

    const existingProfile = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
    });

    if (existingProfile) {
      const updated = await prisma.organizerProfile.update({
        where: {
          userId,
        },
        data: {
          organizationName,
          country: country !== undefined ? country : existingProfile.country,
          description: description !== undefined ? description : existingProfile.description,
          website: website !== undefined ? website : existingProfile.website,
          contactEmail: contactEmail !== undefined ? contactEmail : existingProfile.contactEmail,
          phone: phone !== undefined ? phone : existingProfile.phone,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Organizer profile updated successfully.",
        profile: updated,
      });
    }

    const profile = await prisma.organizerProfile.create({
      data: {
        userId,
        organizationName,
        country: country || null,
        description: description || null,
        website: website || null,
        contactEmail: contactEmail || null,
        phone: phone || null,
      },
    });

    res.status(201).json({
      success: true,
      message: "Organizer profile created successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// PUT /api/organizer/profile
// Update organizer profile
// ==========================================
async function updateOrganizerProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      organizationName,
      country,
      description,
      website,
      contactEmail,
      phone,
    } = req.body;

    const existingProfile = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
    });

    if (!existingProfile) {
      const newProfile = await prisma.organizerProfile.create({
        data: {
          userId,
          organizationName: organizationName || req.user.name || "Scholarship Organization",
          country: country || null,
          description: description || null,
          website: website || null,
          contactEmail: contactEmail || req.user.email || null,
          phone: phone || null,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Organizer profile created successfully.",
        profile: newProfile,
      });
    }

    const updateData = {};

    if (organizationName !== undefined) {
      updateData.organizationName = organizationName;
    }

    if (country !== undefined) {
      updateData.country = country;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (website !== undefined) {
      updateData.website = website;
    }

    if (contactEmail !== undefined) {
      updateData.contactEmail = contactEmail;
    }

    if (phone !== undefined) {
      updateData.phone = phone;
    }

    const profile = await prisma.organizerProfile.update({
      where: {
        userId,
      },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: "Organizer profile updated successfully.",
      profile,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOrganizerProfile,
  createOrganizerProfile,
  updateOrganizerProfile,
};
