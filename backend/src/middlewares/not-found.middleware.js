function notFoundMiddleware(_request, response) {
  return response.status(404).json({
    success: false,
    error: "Route not found.",
  });
}

module.exports = notFoundMiddleware;