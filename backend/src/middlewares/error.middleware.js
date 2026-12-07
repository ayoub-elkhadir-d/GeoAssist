function errorMiddleware(error, _request, response, _next) {
  console.error(error);

  if (error && Number.isInteger(error.statusCode)) {
    return response.status(error.statusCode).json({
      success: false,
      error: error.message,
    });
  }

  return response.status(500).json({
    success: false,
    error: "Internal server error.",
  });
}

module.exports = errorMiddleware;