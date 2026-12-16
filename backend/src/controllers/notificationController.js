const prisma = require("../utils/prisma");

// GET /api/notifications - Get current user's notifications
async function getMyNotifications(req, res, next) {
  try {
    const userId = req.user.id;
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/notifications/:id/read - Mark one notification as read
async function markAsRead(req, res, next) {
  try {
    const userId = req.user.id;
    const notifId = Number(req.params.id);

    const notif = await prisma.notification.findUnique({
      where: { id: notifId },
    });

    if (!notif || notif.userId !== userId) {
      return res.status(404).json({ success: false, message: "Notification not found." });
    }

    const updated = await prisma.notification.update({
      where: { id: notifId },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "Notification marked as read.",
      notification: updated,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/notifications/read-all - Mark all as read
async function markAllAsRead(req, res, next) {
  try {
    const userId = req.user.id;
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/notifications/broadcast - Admin broadcast
async function broadcastNotification(req, res, next) {
  try {
    const { title, message, targetRole, link } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: "Title and message are required." });
    }

    let targetUsers = await prisma.user.findMany({ where: { isActive: true } });
    if (targetRole && targetRole !== "ALL") {
      targetUsers = targetUsers.filter((u) => u.role === targetRole);
    }

    for (const u of targetUsers) {
      await prisma.notification.create({
        data: {
          userId: u.id,
          title,
          message,
          type: "INFO",
          link: link || null,
        },
      });
    }

    res.json({
      success: true,
      message: `Notification broadcast to ${targetUsers.length} users.`,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  broadcastNotification,
};
