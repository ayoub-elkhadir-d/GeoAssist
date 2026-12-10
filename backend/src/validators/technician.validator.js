function validatePosition(request, response, next) {
  const position = request.body && request.body.position;

  if (
    !position ||
    position.type !== "Point" ||
    !Array.isArray(position.coordinates) ||
    position.coordinates.length !== 2 ||
    !Number.isFinite(position.coordinates[0]) ||
    !Number.isFinite(position.coordinates[1]) ||
    position.coordinates[0] < -180 ||
    position.coordinates[0] > 180 ||
    position.coordinates[1] < -90 ||
    position.coordinates[1] > 90
  ) {
    return response.status(400).json({
      success: false,
      error: "Position must be a valid GeoJSON Point.",
    });
  }

  return next();
}

module.exports = { validatePosition };