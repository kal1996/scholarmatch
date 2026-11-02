function organizerOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Not authorized.",
    });
  }

  if (req.user.role !== "ORGANIZER") {
    return res.status(403).json({
      success: false,
      message: "Organizer access required.",
    });
  }

  next();
}

module.exports = {
  organizerOnly,
};