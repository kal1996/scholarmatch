function notFound(req, res, next) {
  res.status(404);

  const error = new Error(`Route not found: ${req.originalUrl}`);

  next(error);
}

function errorHandler(err, req, res, next) {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    message: err.message,
  });
}

module.exports = {
  notFound,
  errorHandler,
};