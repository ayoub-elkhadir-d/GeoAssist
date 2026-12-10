const mongoose = require("mongoose");
const sitesService = require("../services/sites.service");

function isValidLocation(location) {
  const coordinates = location && location.coordinates;

  return Boolean(
    location &&
      location.type === "Point" &&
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

async function getMySites(req, res, next) {
  try {
    const sites = await sitesService.getSites(req.user.userId);
    return res.status(200).json({ success: true, sites });
  } catch (error) {
    return next(error);
  }
}

async function createSite(req, res, next) {
  const { name, address, sector, location } = req.body || {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof address !== "string" ||
    !address.trim()
  ) {
    return res.status(400).json({
      success: false,
      error: "Name and address are required.",
    });
  }

  if (!mongoose.isObjectIdOrHexString(sector)) {
    return res.status(400).json({
      success: false,
      error: "A valid sector ID is required.",
    });
  }

  if (!isValidLocation(location)) {
    return res.status(400).json({
      success: false,
      error: "Location must be a GeoJSON Point with valid [longitude, latitude] coordinates.",
    });
  }

  try {
    const site = await sitesService.createSite(req.user.userId, {
      name: name.trim(),
      address: address.trim(),
      sector,
      location,
    });

    if (!site) {
      return res.status(400).json({
        success: false,
        error: "The selected sector does not exist or is inactive.",
      });
    }

    return res.status(201).json({ success: true, site });
  } catch (error) {
    return next(error);
  }
}

async function updateSite(req, res, next) {
  const { id } = req.params;
  const updates = req.body;
  const allowedFields = ["name", "address", "sector", "location"];

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      error: "Invalid site ID.",
    });
  }

  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0 ||
    Object.keys(updates).some((field) => !allowedFields.includes(field))
  ) {
    return res.status(400).json({
      success: false,
      error: "Provide at least one allowed field: name, address, sector, or location.",
    });
  }

  if (
    updates.name !== undefined &&
    (typeof updates.name !== "string" || !updates.name.trim())
  ) {
    return res.status(400).json({
      success: false,
      error: "Name must be a non-empty string.",
    });
  }

  if (
    updates.address !== undefined &&
    (typeof updates.address !== "string" || !updates.address.trim())
  ) {
    return res.status(400).json({
      success: false,
      error: "Address must be a non-empty string.",
    });
  }

  if (
    updates.sector !== undefined &&
    !mongoose.isObjectIdOrHexString(updates.sector)
  ) {
    return res.status(400).json({
      success: false,
      error: "A valid sector ID is required.",
    });
  }

  if (
    updates.location !== undefined &&
    !isValidLocation(updates.location)
  ) {
    return res.status(400).json({
      success: false,
      error: "Location must be a GeoJSON Point with valid [longitude, latitude] coordinates.",
    });
  }

  const normalizedUpdates = { ...updates };
  if (typeof normalizedUpdates.name === "string") {
    normalizedUpdates.name = normalizedUpdates.name.trim();
  }
  if (typeof normalizedUpdates.address === "string") {
    normalizedUpdates.address = normalizedUpdates.address.trim();
  }

  try {
    const site = await sitesService.updateSite(
      req.user.userId,
      id,
      normalizedUpdates,
    );
    return res.status(200).json({ success: true, site });
  } catch (error) {
    if (error && Number.isInteger(error.statusCode)) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
      });
    }
    return next(error);
  }
}

module.exports = { getMySites, createSite, updateSite };