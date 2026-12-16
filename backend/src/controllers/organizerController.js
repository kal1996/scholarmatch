const prisma = require("../utils/prisma");
const fs = require("fs/promises");
const path = require("path");
const { providerVerificationStorageDirectory } = require("../middleware/providerVerificationUpload");
const { validateProviderDomain } = require("../utils/providerDomainValidation");
const {
  extractProviderLicenseText,
  verifyProviderLicenseText,
} = require("../utils/providerLicenseVerification");

function serializeOrganizerProfile(profile) {
  if (!profile) return profile;
  const { verificationDocStorageKey, ...safeProfile } = profile;
  return {
    ...safeProfile,
    organizationName: profile.orgName,
    contactEmail: profile.officialEmail,
    verificationDocUrl: profile.licenseDocUrl,
    isVerified: profile.isVerified === true,
  };
}

function getDomainValidation(email, website) {
  return validateProviderDomain(email, website);
}

function clearVerificationDocumentData() {
  return {
    licenseDocUrl: null,
    verificationDocStorageKey: null,
    verificationDocFileName: null,
    verificationDocMimeType: null,
    docMatchesOrgName: false,
    verifiedAt: null,
  };
}

async function removeStoredVerificationDocument(profile) {
  if (!profile?.verificationDocStorageKey) return;
  const documentPath = path.join(
    providerVerificationStorageDirectory,
    path.basename(profile.verificationDocStorageKey)
  );
  await fs.unlink(documentPath).catch((error) => {
    if (error.code !== "ENOENT") console.error("Could not remove stale provider document:", error);
  });
}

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
      profile: serializeOrganizerProfile(profile),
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
      organizationName: requestedOrgName,
      orgName,
      country,
      description,
      website,
      contactEmail: requestedContactEmail,
      officialEmail,
      phone,
      licenseNumber,
    } = req.body;
    const organizationName = requestedOrgName || orgName;
    const contactEmail = requestedContactEmail || officialEmail;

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
      const nextEmail = contactEmail !== undefined ? contactEmail : existingProfile.officialEmail;
      const nextWebsite = website !== undefined ? website : existingProfile.website;
      const domainValidation = getDomainValidation(nextEmail, nextWebsite);
      if (!domainValidation.valid) {
        return res.status(400).json({
          success: false,
          field: domainValidation.field,
          message: domainValidation.message,
        });
      }
      const identityChanged =
        organizationName !== existingProfile.orgName ||
        nextEmail !== existingProfile.officialEmail ||
        nextWebsite !== existingProfile.website ||
        (licenseNumber !== undefined && licenseNumber !== existingProfile.licenseNumber);
      const updated = await prisma.organizerProfile.update({
        where: {
          userId,
        },
        data: {
          orgName: organizationName,
          officialEmail: nextEmail,
          country: country !== undefined ? country : existingProfile.country,
          description: description !== undefined ? description : existingProfile.description,
          website: nextWebsite,
          licenseNumber: licenseNumber !== undefined ? licenseNumber : existingProfile.licenseNumber,
          isTrustedDomain: domainValidation.isTrustedDomain === true,
          ...(identityChanged
            ? {
                isVerified: false,
                verificationStatus: "PENDING",
                rejectionReason: null,
                ...clearVerificationDocumentData(),
              }
            : {}),
          phone: phone !== undefined ? phone : existingProfile.phone,
        },
      });
      if (identityChanged) await removeStoredVerificationDocument(existingProfile);

      return res.status(200).json({
        success: true,
        message: "Organizer profile updated successfully.",
        profile: serializeOrganizerProfile(updated),
      });
    }

    const submittedDomain = getDomainValidation(contactEmail, website);
    if (!submittedDomain.valid) {
      return res.status(400).json({
        success: false,
        field: submittedDomain.field,
        message: submittedDomain.message,
      });
    }

    const profile = await prisma.organizerProfile.create({
      data: {
        userId,
        orgName: organizationName,
        officialEmail: contactEmail || null,
        country: country || null,
        description: description || null,
        website: website || null,
        licenseNumber: licenseNumber || null,
        isTrustedDomain: submittedDomain.isTrustedDomain === true,
        phone: phone || null,
      },
    });

    res.status(201).json({
      success: true,
      message: "Organizer profile created successfully.",
      profile: serializeOrganizerProfile(profile),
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
      organizationName: requestedOrgName,
      orgName,
      country,
      description,
      website,
      contactEmail: requestedContactEmail,
      officialEmail,
      phone,
      licenseNumber,
    } = req.body;
    const organizationName = requestedOrgName || orgName;
    const contactEmail = requestedContactEmail || officialEmail;

    const existingProfile = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
    });

    if (!existingProfile) {
      const newEmail = contactEmail || req.user.email;
      const domainValidation = getDomainValidation(newEmail, website);
      if (!domainValidation.valid) {
        return res.status(400).json({
          success: false,
          field: domainValidation.field,
          message: domainValidation.message,
        });
      }
      const newProfile = await prisma.organizerProfile.create({
        data: {
          userId,
          orgName: organizationName || req.user.name || "Scholarship Organization",
          officialEmail: newEmail,
          country: country || null,
          description: description || null,
          website: website || null,
          licenseNumber: licenseNumber || null,
          isTrustedDomain: domainValidation.isTrustedDomain === true,
          phone: phone || null,
        },
      });

      return res.status(200).json({
        success: true,
        message: "Organizer profile created successfully.",
        profile: serializeOrganizerProfile(newProfile),
      });
    }

    const updateData = {};
    const nextOrgName = organizationName !== undefined ? organizationName : existingProfile.orgName;
    const nextEmail = contactEmail !== undefined ? contactEmail : existingProfile.officialEmail;
    const nextWebsite = website !== undefined ? website : existingProfile.website;
    const nextLicenseNumber =
      licenseNumber !== undefined ? licenseNumber : existingProfile.licenseNumber;
    const domainValidation =
      website !== undefined || contactEmail !== undefined
        ? getDomainValidation(nextEmail, nextWebsite)
        : { valid: true, isTrustedDomain: existingProfile.isTrustedDomain };
    if (!domainValidation.valid) {
      return res.status(400).json({
        success: false,
        field: domainValidation.field,
        message: domainValidation.message,
      });
    }

    const identityChanged =
      nextOrgName !== existingProfile.orgName ||
      nextEmail !== existingProfile.officialEmail ||
      nextWebsite !== existingProfile.website ||
      nextLicenseNumber !== existingProfile.licenseNumber;

    if (organizationName !== undefined) {
      updateData.orgName = organizationName;
    }
    if (contactEmail !== undefined) updateData.officialEmail = contactEmail;

    if (country !== undefined) {
      updateData.country = country;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (website !== undefined) {
      updateData.website = website;
    }

    if (licenseNumber !== undefined) {
      updateData.licenseNumber = licenseNumber;
    }
    if (website !== undefined || contactEmail !== undefined) {
      updateData.isTrustedDomain = domainValidation.isTrustedDomain === true;
    }
    if (identityChanged) {
      updateData.isVerified = false;
      updateData.verificationStatus = "PENDING";
      updateData.rejectionReason = null;
      Object.assign(updateData, clearVerificationDocumentData());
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
    if (identityChanged) await removeStoredVerificationDocument(existingProfile);

    res.status(200).json({
      success: true,
      message: "Organizer profile updated successfully.",
      profile: serializeOrganizerProfile(profile),
    });
  } catch (error) {
    next(error);
  }
}

async function uploadOrganizerVerificationDocument(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Select an accreditation or license PDF." });
  }

  let documentSaved = false;
  try {
    const profile = await prisma.organizerProfile.findUnique({
      where: { userId: req.user.id },
    });
    if (!profile) {
      await fs.unlink(req.file.path).catch((error) => {
        if (error.code !== "ENOENT") console.error("Could not remove rejected provider document:", error);
      });
      return res.status(404).json({
        success: false,
        message: "Complete your organization profile before uploading verification documents.",
      });
    }

    const licenseNumber = String(req.body.licenseNumber || profile.licenseNumber || "").trim();
    if (!licenseNumber || licenseNumber.length > 120 || !profile.orgName?.trim()) {
      await fs.unlink(req.file.path).catch((error) => {
        if (error.code !== "ENOENT") console.error("Could not remove incomplete provider document:", error);
      });
      return res.status(400).json({
        success: false,
        message: "Provide an organization name and a license number (up to 120 characters) before uploading.",
      });
    }

    const fileBuffer = await fs.readFile(req.file.path);
    if (req.file.mimetype !== "application/pdf" || fileBuffer.subarray(0, 5).toString() !== "%PDF-") {
      await fs.unlink(req.file.path).catch((error) => {
        if (error.code !== "ENOENT") console.error("Could not remove invalid provider document:", error);
      });
      return res.status(422).json({
        success: false,
        message: "The selected file is not a valid PDF document.",
      });
    }

    let docMatchesOrgName;
    try {
      const text = await extractProviderLicenseText(fileBuffer);
      ({ docMatchesOrgName } = verifyProviderLicenseText(text, profile.orgName, licenseNumber));
    } catch (error) {
      await fs.unlink(req.file.path).catch((cleanupError) => {
        if (cleanupError.code !== "ENOENT") console.error("Could not remove unreadable provider PDF:", cleanupError);
      });
      return res.status(422).json({
        success: false,
        message: "The PDF is unreadable or contains no extractable text. Upload a readable, text-based PDF.",
      });
    }

    const documentUrl = `/api/admin/providers/${profile.id}/verification-document`;
    const updated = await prisma.organizerProfile.update({
      where: { id: profile.id },
      data: {
        licenseNumber,
        licenseDocUrl: documentUrl,
        verificationDocStorageKey: path.basename(req.file.filename),
        verificationDocFileName: path.basename(req.file.originalname),
        verificationDocMimeType: req.file.mimetype,
        verificationStatus: "PENDING",
        isVerified: false,
        verifiedAt: null,
        docMatchesOrgName,
        rejectionReason: null,
      },
    });
    documentSaved = true;

    if (profile.verificationDocStorageKey) {
      const previousPath = path.join(providerVerificationStorageDirectory, path.basename(profile.verificationDocStorageKey));
      await fs.unlink(previousPath).catch((error) => {
        if (error.code !== "ENOENT") console.error("Could not remove replaced provider document:", error);
      });
    }

    res.status(200).json({
      success: true,
      message: "Verification document uploaded. Your organization is pending Admin review.",
      profile: serializeOrganizerProfile(updated),
      docMatchesOrgName,
    });
  } catch (error) {
    if (!documentSaved && req.file?.path) {
      await fs.unlink(req.file.path).catch((cleanupError) => {
        if (cleanupError.code !== "ENOENT") console.error("Could not clean up provider document upload:", cleanupError);
      });
    }
    next(error);
  }
}

// ==========================================
// GET /api/organizer/stats
// Get aggregate KPI & analytics for organizer
// ==========================================
async function getOrganizerStats(req, res, next) {
  try {
    const userId = req.user.id;

    const organizer = await prisma.organizerProfile.findUnique({
      where: {
        userId,
      },
    });

    if (!organizer) {
      return res.status(200).json({
        success: true,
        hasProfile: false,
        stats: {
          totalScholarships: 0,
          activeScholarships: 0,
          inactiveScholarships: 0,
          totalApplications: 0,
          pendingReviews: 0,
          underReview: 0,
          acceptedCount: 0,
          rejectedCount: 0,
          withdrawnCount: 0,
          totalFunding: 0,
          averageGPA: 0,
          degreeBreakdown: {},
          topMajors: {},
          recentApplications: [],
          popularScholarships: [],
        },
      });
    }

    const scholarships = await prisma.scholarship.findMany({
      where: {
        organizerId: organizer.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const applications = await prisma.application.findMany({
      where: {
        scholarship: {
          organizerId: organizer.id,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true,
          },
        },
        scholarship: true,
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    const totalScholarships = scholarships.length;
    const activeScholarships = scholarships.filter((s) => s.isActive).length;
    const inactiveScholarships = totalScholarships - activeScholarships;

    const totalApplications = applications.length;
    const pendingReviews = applications.filter((a) => a.status === "PENDING").length;
    const underReview = applications.filter((a) => a.status === "UNDER_REVIEW").length;
    const acceptedCount = applications.filter(
      (a) => a.status === "ACCEPTED" || a.status === "APPROVED"
    ).length;
    const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;
    const withdrawnCount = applications.filter((a) => a.status === "WITHDRAWN").length;

    const totalFunding = scholarships.reduce(
      (sum, s) => sum + (s.fundingAmount ? Number(s.fundingAmount) : 0),
      0
    );

    // GPA calculations
    const gpaValues = applications
      .map((a) => a.user?.profile?.gpa)
      .filter((g) => g !== null && g !== undefined && !Number.isNaN(Number(g)))
      .map((g) => Number(g));

    const averageGPA =
      gpaValues.length > 0
        ? Number((gpaValues.reduce((sum, v) => sum + v, 0) / gpaValues.length).toFixed(2))
        : 0;

    // Breakdown by Degree Level
    const degreeBreakdown = {};
    // Breakdown by Major
    const topMajors = {};

    applications.forEach((a) => {
      const deg = a.user?.profile?.degreeLevel || a.scholarship?.degreeLevel || "Unspecified";
      degreeBreakdown[deg] = (degreeBreakdown[deg] || 0) + 1;

      const maj = a.user?.profile?.major || "Unspecified";
      topMajors[maj] = (topMajors[maj] || 0) + 1;
    });

    // Popular scholarships with applicant counts
    const popularScholarships = scholarships.map((s) => {
      const count = applications.filter((a) => a.scholarshipId === s.id).length;
      return {
        id: s.id,
        title: s.title,
        isActive: s.isActive,
        fundingAmount: s.fundingAmount,
        currency: s.currency,
        deadline: s.deadline,
        applicantCount: count,
      };
    }).sort((a, b) => b.applicantCount - a.applicantCount);

    // Recent 5 applications
    const recentApplications = applications.slice(0, 5).map((a) => ({
      id: a.id,
      applicantName: a.user?.name || "Student",
      applicantEmail: a.user?.email || "",
      university: a.user?.profile?.university || "",
      gpa: a.user?.profile?.gpa,
      scholarshipTitle: a.scholarship?.title || "",
      scholarshipId: a.scholarshipId,
      status: a.status,
      appliedAt: a.appliedAt,
    }));

    res.status(200).json({
      success: true,
      hasProfile: true,
      stats: {
        totalScholarships,
        activeScholarships,
        inactiveScholarships,
        totalApplications,
        pendingReviews,
        underReview,
        acceptedCount,
        rejectedCount,
        withdrawnCount,
        totalFunding,
        averageGPA,
        degreeBreakdown,
        topMajors,
        popularScholarships,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getOrganizerProfile,
  createOrganizerProfile,
  updateOrganizerProfile,
  uploadOrganizerVerificationDocument,
  getOrganizerStats,
};
