const prisma = require("./prisma");

async function recordAdminActivity(actorId, action, entityType, entityId, details) {
  return prisma.adminActivity.create({
    data: {
      actorId,
      action,
      entityType,
      entityId: entityId || null,
      details: details || null,
    },
  });
}

module.exports = recordAdminActivity;
