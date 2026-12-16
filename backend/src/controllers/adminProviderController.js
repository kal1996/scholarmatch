const prisma = require("../utils/prisma");

async function getPendingProviders(req, res, next) {
  try {
    const providers = await prisma.organizerProfile.findMany({
      where: { verificationStatus: "PENDING" },
      include: {
        user: {
          select: { id: true, name: true, email: true },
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
          isVerified: provider.isVerified === true,
          officialEmail: provider.officialEmail || provider.user?.email || null,
        };
      }),
    });
  } catch (error) {
    next(error);
  }
}

async function verifyProvider(req, res, next) {
  try {
    const providerId = Number(req.params.id);
    const { action: requestedAction, status, rejectionReason } = req.body || {};
    const action = requestedAction || (
      status === "VERIFIED" ? "APPROVE" :
        status === "REJECTED" ? "REJECT" :
          status === "PENDING" ? "RESET" : null
    );
    if (!Number.isSafeInteger(providerId) || providerId < 1) {
      return res.status(400).json({ success: false, message: "Invalid provider ID." });
    }
    if (!["APPROVE", "REJECT", "RESET"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be APPROVE, REJECT, or PENDING.",
      });
    }

    const cleanReason = typeof rejectionReason === "string" ? rejectionReason.trim() : "";
    if (action === "REJECT" && (cleanReason.length < 3 || cleanReason.length > 1000)) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason between 3 and 1000 characters is required.",
      });
    }

    const provider = await prisma.organizerProfile.findUnique({
      where: { id: providerId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
    if (!provider) {
      return res.status(404).json({ success: false, message: "Provider not found." });
    }
    if (action === "APPROVE" && (!provider.licenseDocUrl || !provider.licenseNumber)) {
      return res.status(400).json({
        success: false,
        message: "A license number and PDF document must be submitted before approval.",
      });
    }

    const verificationStatus =
      action === "APPROVE" ? "VERIFIED" :
        action === "REJECT" ? "REJECTED" : "PENDING";
    const updated = await prisma.organizerProfile.update({
      where: { id: providerId },
      data: {
        verificationStatus,
        isVerified: action === "APPROVE",
        verifiedAt: action === "APPROVE" ? new Date() : null,
        rejectionReason: action === "REJECT" ? cleanReason : null,
      },
    });
    const { verificationDocStorageKey, ...safeProvider } = updated;
    res.json({
      success: true,
      provider: {
        ...safeProvider,
        organizationName: updated.orgName,
        contactEmail: updated.officialEmail,
        verificationDocUrl: updated.licenseDocUrl,
        isVerified: updated.isVerified === true,
        officialEmail: updated.officialEmail || provider.user?.email || null,
        user: provider.user,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPendingProviders,
  verifyProvider,
};
