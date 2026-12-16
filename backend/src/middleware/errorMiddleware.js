function notFound(req, res, next) {
  res.status(404);

  const error = new Error(`Route not found: ${req.originalUrl}`);

  next(error);
}

function errorHandler(err, req, res, next) {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || "Internal server error";

  if (err.name === "ZodError") {
    statusCode = 400;
    const issues = Array.isArray(err.issues) ? err.issues : err.errors;
    if (Array.isArray(issues) && issues.length > 0) {
      message = issues.map((issue) => issue.message).join(". ");
    }
  } else if (err.code === "P2002") {
    statusCode = 409;
    message = "A record with this value already exists.";
  } else if (err.code === "P2025") {
    statusCode = 404;
    message = "Requested record was not found.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  notFound,
  errorHandler,
};