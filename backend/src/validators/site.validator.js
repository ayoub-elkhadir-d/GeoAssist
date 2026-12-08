function validateGeoJsonPoint(value) {
  return (
    value &&
    value.type === "Point" &&
    Array.isArray(value.coordinates) &&
    value.coordinates.length === 2 &&
    Number.isFinite(value.coordinates[0]) &&
    Number.isFinite(value.coordinates[1]) &&
    value.coordinates[0] >= -180 &&
    value.coordinates[0] <= 180 &&
    value.coordinates[1] >= -90 &&
    value.coordinates[1] <= 90
  );
}

function validateSiteCreate(request, response, next) {
  const { name, address, sector, location } = request.body || {};

  if (typeof name !== "string" || !name.trim()) {
    return response.status(400).json({ success: false, error: "Site name is required." });
  }
  if (typeof address !== "string" || !address.trim()) {
    return response.status(400).json({ success: false, error: "Site address is required." });
  }
  if (!/^([0-9a-fA-F]{24})$/.test(sector || "")) {
    return response.status(400).json({ success: false, error: "A valid sector ID is required." });
  }
  if (!validateGeoJsonPoint(location)) {
    return response.status(400).json({
      success: false,
      error: "Location must be a valid GeoJSON Point.",
    });
  }

  return next();
}

module.exports = { validateGeoJsonPoint, validateSiteCreate };