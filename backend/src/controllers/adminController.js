const prisma = require("../utils/prisma");
const { hashPassword } = require("../utils/password");
const recordAdminActivity = require("../utils/adminActivity");
const fs = require("fs");
const path = require("path");
const { providerVerificationStorageDirectory } = require("../middleware/providerVerificationUpload");

function hideStudentCvStorage(user) {
  if (!user?.profile) return user;
  const {
    cvUrl,
    cvStorageKey,
    cvFileName,
    cvMimeType,
    isCvValidated,
    ...profile
  } = user.profile;
  return { ...user, profile };
}

function slugifyCategory(name) {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

async function getDashboardSummary(req, res, next) {
  try {
    const [users, scholarships, applications, providers, complaints] = await Promise.all([
      prisma.user.findMany({
        select: {
          role: true,
        },
      }),
      prisma.scholarship.findMany(),
      prisma.application.findMany(),
      prisma.organizerProfile.findMany(),
      prisma.complaint.findMany(),
    ]);

    const now = new Date();
    const weekAhead = new Date(now);
    weekAhead.setDate(weekAhead.getDate() + 7);
    const activeScholarships = scholarships.filter(
      (item) =>
        item.isActive &&
        (!item.publicationStatus || item.publicationStatus === "APPROVED") &&
        new Date(item.deadline) >= now
    );
    const pendingApplications = applications.filter(
      (item) => item.status === "PENDING" || item.status === "UNDER_REVIEW"
    ).length;
    const activity = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - offset + 1, 1);
      activity.push({
        label: month.toLocaleDateString("en", { month: "short" }),
        count: applications.filter((item) => {
          const appliedAt = new Date(item.appliedAt);
          return appliedAt >= month && appliedAt < nextMonth;
        }).length,
      });
    }

    res.json({
      success: true,
      stats: {
        activeScholarships: activeScholarships.length,
        totalScholarships: scholarships.length,
        registeredStudents: users.filter((user) => user.role === "STUDENT").length,
        organizers: users.filter((user) => user.role === "ORGANIZER").length,
        applicationsReceived: applications.length,
        pendingApplications,
        providerAccounts: users.filter((user) => user.role === "ORGANIZER").length,
        pendingProviders: providers.filter(
          (provider) => (provider.verificationStatus || "PENDING") === "PENDING"
        ).length,
        expiringScholarships: activeScholarships.filter((item) => {
          const deadline = new Date(item.deadline);
          return deadline >= now && deadline <= weekAhead;
        }).length,
        draftScholarships: scholarships.filter(
          (item) =>
            item.publicationStatus === "DRAFT" ||
            (!item.publicationStatus && !item.isActive)
        ).length,
        publicationRequests: scholarships.filter(
          (item) => item.publicationStatus === "PENDING"
        ).length,
        openComplaints: complaints.filter(
          (item) => item.status === "OPEN" || item.status === "IN_REVIEW"
        ).length,
        expiredScholarships: scholarships.filter(
          (item) =>
            item.isActive &&
            (!item.publicationStatus || item.publicationStatus === "APPROVED") &&
            new Date(item.deadline) < now
        ).length,
        applicationActivity: activity,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminScholarships(req, res, next) {
  try {
    const [scholarships, applications] = await Promise.all([
      prisma.scholarship.findMany({
        include: {
          organizer: {
            select: {
              id: true,
              orgName: true,
              country: true,
              website: true,
              verificationStatus: true,
            },
          },
          category: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.application.findMany(),
    ]);
    const counts = new Map();

    for (const application of applications) {
      counts.set(
        application.scholarshipId,
        (counts.get(application.scholarshipId) || 0) + 1
      );
    }

    res.json({
      success: true,
      count: scholarships.length,
      scholarships: scholarships.map((scholarship) => ({
        ...scholarship,
        organizer: scholarship.organizer
          ? {
              ...scholarship.organizer,
              organizationName: scholarship.organizer.orgName,
            }
          : null,
        applicationCount: counts.get(scholarship.id) || 0,
        publicationStatus:
          scholarship.publicationStatus || (scholarship.isActive ? "APPROVED" : "DRAFT"),
      })),
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminStudents(req, res, next) {
  try {
    const users = await prisma.user.findMany({
      where: {
        role: "STUDENT",
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        profile: true,
      },
    });
    const search = String(req.query.search || "").trim().toLowerCase();
    const students = (search
      ? users.filter((user) =>
          [
            user.name,
            user.email,
            user.profile?.university,
            user.profile?.country,
            user.profile?.major,
          ].some((value) => String(value || "").toLowerCase().includes(search))
        )
      : users).map(hideStudentCvStorage);

    res.json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminAccounts(req, res, next) {
  try {
    const role = String(req.query.role || "STUDENT").toUpperCase();
    if (!["STUDENT", "RECOMMENDER"].includes(role)) {
      return res.status(400).json({ success: false, message: "Unsupported account type." });
    }

    const accounts = await prisma.user.findMany({
      where: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        profile: true,
      },
    });
    const query = String(req.query.search || "").trim().toLowerCase();
    const results = (query
      ? accounts.filter((account) =>
          [account.name, account.email, account.profile?.university, account.profile?.major]
            .some((value) => String(value || "").toLowerCase().includes(query))
        )
      : accounts).map(hideStudentCvStorage);

    res.json({ success: true, count: results.length, accounts: results });
  } catch (error) {
    next(error);
  }
}

async function createRecommenderAccount(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Provide a name, valid email, and password with at least 8 characters.",
      });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email is already registered." });
    }

    const account = await prisma.user.create({
      data: {
        name,
        email,
        password: await hashPassword(password),
        role: "RECOMMENDER",
        isActive: true,
      },
    });
    await recordAdminActivity(req.user.id, "Created recommender account", "User", account.id, email);

    res.status(201).json({
      success: true,
      account: {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        isActive: account.isActive,
        createdAt: account.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function updateAccountStatus(req, res, next) {
  try {
    const userId = Number(req.params.id);
    const { isActive } = req.body;
    if (!Number.isInteger(userId) || typeof isActive !== "boolean") {
      return res.status(400).json({ success: false, message: "A valid account ID and status are required." });
    }
    const account = await prisma.user.findUnique({ where: { id: userId } });
    if (!account || !["STUDENT", "RECOMMENDER"].includes(account.role)) {
      return res.status(404).json({ success: false, message: "Managed account not found." });
    }
    const updated = await prisma.user.update({ where: { id: userId }, data: { isActive } });
    await recordAdminActivity(
      req.user.id,
      isActive ? "Activated account" : "Deactivated account",
      "User",
      userId,
      account.email
    );
    res.json({
      success: true,
      account: { id: updated.id, name: updated.name, email: updated.email, role: updated.role, isActive: updated.isActive },
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminProviders(req, res, next) {
  try {
    const providers = await prisma.organizerProfile.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, isActive: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({
      success: true,
      count: providers.length,
      providers: providers.map((provider) => {
        const { verificationDocStorageKey, ...safeProvider } = provider;
        return {
          ...safeProvider,
          organizationName: provider.orgName,
          contactEmail: provider.officialEmail,
          verificationDocUrl: provider.licenseDocUrl,
          verificationStatus: provider.verificationStatus || "PENDING",
          isVerified: provider.isVerified === true,
        };
      }),
    });
  } catch (error) {
    next(error);
  }
}

async function updateProviderVerification(req, res, next) {
  try {
    const profileId = Number(req.params.id);
    const { status } = req.body;
    if (!Number.isInteger(profileId) || !["PENDING", "VERIFIED", "REJECTED"].includes(status)) {
      return res.status(400).json({ success: false, message: "A valid provider and verification status are required." });
    }
    const profile = await prisma.organizerProfile.findUnique({
      where: { id: profileId },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, isActive: true },
        },
      },
    });
    if (!profile) {
      return res.status(404).json({ success: false, message: "Provider account not found." });
    }
    if (status === "VERIFIED" && (!profile.licenseDocUrl || !profile.licenseNumber)) {
      return res.status(400).json({
        success: false,
        message: "A provider must submit a license number and PDF before verification.",
      });
    }
    const updated = await prisma.organizerProfile.update({
      where: { userId: profile.userId },
      data: {
        verificationStatus: status,
        isVerified: status === "VERIFIED",
        verifiedAt: status === "VERIFIED" ? new Date() : null,
        rejectionReason:
          status === "REJECTED"
            ? String(req.body.rejectionReason || "").trim() || null
            : null,
      },
    });
    await recordAdminActivity(req.user.id, `Set provider verification to ${status}`, "OrganizerProfile", profileId, profile.orgName);
    res.json({
      success: true,
      provider: {
        ...updated,
        organizationName: updated.orgName,
        contactEmail: updated.officialEmail,
        verificationDocUrl: updated.licenseDocUrl,
        verificationDocStorageKey: undefined,
        isVerified: updated.isVerified === true,
        user: profile.user,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function sendProviderVerificationDocument(req, res, next) {
  try {
    const profileId = Number(req.params.id);
    if (!Number.isInteger(profileId)) {
      return res.status(400).json({ success: false, message: "Invalid provider ID." });
    }
    const profile = await prisma.organizerProfile.findUnique({ where: { id: profileId } });
    if (!profile?.verificationDocStorageKey) {
      return res.status(404).json({ success: false, message: "Verification document not found." });
    }
    const filePath = path.join(
      providerVerificationStorageDirectory,
      path.basename(profile.verificationDocStorageKey)
    );
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "Verification document is unavailable." });
    }

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "sandbox");
    const fileName = path
      .basename(profile.verificationDocFileName || "verification-document")
      .replace(/["\r\n]/g, "_");
    res.setHeader("Content-Disposition", `inline; filename="${fileName}"`);
    res.type(profile.verificationDocMimeType || "application/octet-stream");
    return res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
}

async function getPublicationRequests(req, res, next) {
  try {
    const scholarships = await prisma.scholarship.findMany({
      where: { publicationStatus: "PENDING" },
      include: {
        organizer: {
          select: {
            id: true,
            orgName: true,
            country: true,
            website: true,
            verificationStatus: true,
          },
        },
        category: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({
      success: true,
      count: scholarships.length,
      requests: scholarships.map((scholarship) => ({
        ...scholarship,
        organizer: scholarship.organizer
          ? {
              ...scholarship.organizer,
              organizationName: scholarship.organizer.orgName,
            }
          : null,
      })),
    });
  } catch (error) {
    next(error);
  }
}

async function resolvePublicationRequest(req, res, next) {
  try {
    const scholarshipId = Number(req.params.id);
    const { status } = req.body;
    if (!Number.isInteger(scholarshipId) || !["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ success: false, message: "Choose APPROVED or REJECTED for a valid request." });
    }
    const existing = await prisma.scholarship.findUnique({ where: { id: scholarshipId } });
    if (!existing || existing.publicationStatus !== "PENDING") {
      return res.status(404).json({ success: false, message: "Pending publication request not found." });
    }
    if (status === "APPROVED" && existing.organizerId) {
      const provider = await prisma.organizerProfile.findUnique({
        where: { id: existing.organizerId },
      });
      if (provider && provider.verificationStatus !== "VERIFIED") {
        return res.status(400).json({
          success: false,
          message: "Verify the scholarship provider before approving this request.",
        });
      }
    }
    const approved = status === "APPROVED";
    const updated = await prisma.scholarship.update({
      where: { id: scholarshipId },
      data: {
        publicationStatus: status,
        isActive: approved && new Date(existing.deadline) >= new Date(),
      },
    });
    await recordAdminActivity(req.user.id, `${status} scholarship publication`, "Scholarship", scholarshipId, existing.title);
    res.json({ success: true, scholarship: updated });
  } catch (error) {
    next(error);
  }
}

async function getCategories(req, res, next) {
  try {
    const categories = await prisma.scholarshipCategory.findMany({ orderBy: { name: "asc" } });
    res.json({ success: true, count: categories.length, categories });
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const description = String(req.body.description || "").trim();
    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ success: false, message: "Category name must be 2–80 characters." });
    }
    const slug = slugifyCategory(name);
    const category = await prisma.scholarshipCategory.create({ data: { name, slug, description: description || null } });
    await recordAdminActivity(req.user.id, "Created category", "ScholarshipCategory", category.id, name);
    res.status(201).json({ success: true, category });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ success: false, message: "A category with this name already exists." });
    }
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const categoryId = Number(req.params.id);
    const { name, description, isActive } = req.body;
    if (!Number.isInteger(categoryId) || (isActive !== undefined && typeof isActive !== "boolean")) {
      return res.status(400).json({ success: false, message: "Invalid category update." });
    }
    const data = {};
    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2 || cleanName.length > 80) {
        return res.status(400).json({ success: false, message: "Category name must be 2–80 characters." });
      }
      data.name = cleanName;
      data.slug = slugifyCategory(cleanName);
    }
    if (description !== undefined) data.description = String(description).trim() || null;
    if (isActive !== undefined) data.isActive = isActive;
    const category = await prisma.scholarshipCategory.update({ where: { id: categoryId }, data });
    await recordAdminActivity(req.user.id, "Updated category", "ScholarshipCategory", categoryId, category.name);
    res.json({ success: true, category });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ success: false, message: "A category with this name already exists." });
    }
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const categoryId = Number(req.params.id);
    if (!Number.isInteger(categoryId)) {
      return res.status(400).json({ success: false, message: "Invalid category ID." });
    }
    const category = await prisma.scholarshipCategory.delete({ where: { id: categoryId } });
    await recordAdminActivity(req.user.id, "Deleted category", "ScholarshipCategory", categoryId, category.name);
    res.json({ success: true, message: "Category deleted." });
  } catch (error) {
    next(error);
  }
}

async function getAdminComplaints(req, res, next) {
  try {
    const complaints = await prisma.complaint.findMany({
      include: {
        reporter: { select: { id: true, name: true, email: true } },
        handledBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    next(error);
  }
}

async function updateComplaint(req, res, next) {
  try {
    const complaintId = Number(req.params.id);
    const { status, adminNote } = req.body;
    if (!Number.isInteger(complaintId) || !["OPEN", "IN_REVIEW", "RESOLVED", "DISMISSED"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid complaint status." });
    }
    const complaint = await prisma.complaint.update({
      where: { id: complaintId },
      data: { status, adminNote: adminNote === undefined ? undefined : String(adminNote).trim() || null, handledById: req.user.id },
    });
    await recordAdminActivity(req.user.id, `Updated complaint to ${status}`, "Complaint", complaintId, complaint.subject);
    res.json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
}

async function createComplaint(req, res, next) {
  try {
    const subject = String(req.body.subject || "").trim();
    const description = String(req.body.description || "").trim();
    const targetType = req.body.targetType || "OTHER";
    if (!subject || !description || !["USER", "SCHOLARSHIP", "APPLICATION", "OTHER"].includes(targetType)) {
      return res.status(400).json({ success: false, message: "Subject, description, and a valid target type are required." });
    }
    const complaint = await prisma.complaint.create({
      data: {
        reporterId: req.user.id,
        targetType,
        targetId: req.body.targetId ? Number(req.body.targetId) : null,
        subject,
        description,
      },
    });
    res.status(201).json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
}

async function getAdminActivities(req, res, next) {
  try {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 100));
    const activities = await prisma.adminActivity.findMany({
      include: { actor: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    res.json({ success: true, count: activities.length, activities });
  } catch (error) {
    next(error);
  }
}

async function getSystemSettings(req, res, next) {
  try {
    const settings = await prisma.systemSetting.findMany({ orderBy: { key: "asc" } });
    res.json({
      success: true,
      settings: {
        platformName: "ScholarMatch",
        supportEmail: "support@scholarmatch.edu",
        supportUrl: "",
        defaultCurrency: "USD",
        ...Object.fromEntries(settings.map((setting) => [setting.key, setting.value])),
      },
    });
  } catch (error) {
    next(error);
  }
}

async function updateSystemSettings(req, res, next) {
  try {
    const allowedKeys = ["platformName", "supportEmail", "supportUrl", "defaultCurrency"];
    const entries = Object.entries(req.body || {});
    if (!entries.length || entries.some(([key, value]) => !allowedKeys.includes(key) || typeof value !== "string" || value.trim().length > 160)) {
      return res.status(400).json({ success: false, message: "Provide valid platform settings." });
    }
    const updates = await Promise.all(entries.map(([key, value]) =>
      prisma.systemSetting.upsert({
        where: { key },
        create: { key, value: value.trim(), updatedById: req.user.id },
        update: { value: value.trim(), updatedById: req.user.id },
      })
    ));
    await recordAdminActivity(req.user.id, "Updated system settings", "SystemSetting", null, entries.map(([key]) => key).join(", "));
    res.json({ success: true, settings: Object.fromEntries(updates.map((setting) => [setting.key, setting.value])) });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboardSummary,
  getAdminScholarships,
  getAdminStudents,
  getAdminAccounts,
  createRecommenderAccount,
  updateAccountStatus,
  getAdminProviders,
  updateProviderVerification,
  sendProviderVerificationDocument,
  getPublicationRequests,
  resolvePublicationRequest,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminComplaints,
  updateComplaint,
  createComplaint,
  getAdminActivities,
  getSystemSettings,
  updateSystemSettings,
};
