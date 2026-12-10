const techniciansService = require("../services/technicians.service");

function sendError(error, res, next) {
  if (error && Number.isInteger(error.statusCode)) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
    });
  }
  return next(error);
}

function validPosition(position) {
  const coordinates = position && position.coordinates;
  return Boolean(
    position &&
      position.type === "Point" &&
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      Number.isFinite(coordinates[0]) &&
      Number.isFinite(coordinates[1]) &&
      coordinates[0] >= -180 &&
      coordinates[0] <= 180 &&
      coordinates[1] >= -90 &&
      coordinates[1] <= 90,
  );
}

async function getMe(req, res, next) {
  try {
    const technician = await techniciansService.getTechnician(
      req.user.userId,
    );
    return res.status(200).json({ success: true, technician });
  } catch (error) {
    return sendError(error, res, next);
  }
}

async function updatePosition(req, res, next) {
  const { position } = req.body || {};
  if (!validPosition(position)) {
    return res.status(400).json({
      success: false,
      error: "Position must be a GeoJSON Point with valid [longitude, latitude] coordinates.",
    });
  }

  try {
    const technician = await techniciansService.updatePosition(
      req.user.userId,
      position,
    );
    return res.status(200).json({ success: true, technician });
  } catch (error) {
    return sendError(error, res, next);
  }
}

async function updateAvailability(req, res, next) {
  const { available } = req.body || {};
  if (typeof available !== "boolean") {
    return res.status(400).json({
      success: false,
      error: "Available must be a boolean.",
    });
  }

  try {
    const technician = await techniciansService.updateAvailability(
      req.user.userId,
      available,
    );
    return res.status(200).json({ success: true, technician });
  } catch (error) {
    return sendError(error, res, next);
  }
}

module.exports = { getMe, updatePosition, updateAvailability };
