const mongoose = require("mongoose");
const interventionsService = require("../services/interventions.service");

function sendError(error, res, next) {
  if (error && Number.isInteger(error.statusCode)) {
    return res.status(error.statusCode).json({
      success: false,
      error: error.message,
    });
  }
  return next(error);
}

function isParticipantRole(role) {
  return role === "client" || role === "technician";
}

async function create(req, res, next) {
  const { title, description, siteId } = req.body || {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    return res.status(400).json({
      success: false,
      error: "Title and description are required.",
    });
  }

  if (!mongoose.isObjectIdOrHexString(siteId)) {
    return res.status(400).json({
      success: false,
      error: "A valid site ID is required.",
    });
  }

  try {
    const intervention = await interventionsService.createIntervention(
      req.user.userId,
      {
        title: title.trim(),
        description: description.trim(),
        siteId,
      },
    );

    return res.status(201).json({ success: true, intervention });
  } catch (error) {
    return sendError(error, res, next);
  }
}





async function getMine(req, res, next) {
  if (!isParticipantRole(req.user.role)) {
    return res.status(403).json({ success: false, error: "Access denied." });
  }

  const { status, sector } = req.query;
  const validStatuses = ["open", "assigned", "in_progress", "completed"];

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, error: "Invalid status filter." });
  }
  if (sector && !mongoose.isObjectIdOrHexString(sector)) {
    return res.status(400).json({ success: false, error: "Invalid sector ID." });
  }

  try {
    const interventions = await interventionsService.getMyInterventions(
      req.user.userId,
      req.user.role,
      { status, sector },
    );
    return res.status(200).json({ success: true, interventions });
  } catch (error) {
    return sendError(error, res, next);
  }
}





async function getById(req, res, next) {
  if (!isParticipantRole(req.user.role)) {
    return res.status(403).json({ success: false, error: "Access denied." });
  }

  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ success: false, error: "Invalid intervention ID." });
  }

  try {
    const intervention = await interventionsService.getInterventionById(
      req.user.userId,
      req.user.role,
      req.params.id,
    );
    return res.status(200).json({ success: true, intervention });
  } catch (error) {
    return sendError(error, res, next);
  }
}

function getRadius(value) {
  const radiusKm = Number(value);
  return Number.isFinite(radiusKm) && radiusKm >= 0.1 && radiusKm <= 50
    ? radiusKm
    : null;
}





async function findNearby(req, res, next) {
  const radiusKm = getRadius(req.query.radiusKm);
  if (radiusKm === null) {
    return res.status(400).json({
      success: false,
      error: "radiusKm must be between 0.1 and 50.",
    });
  }

  try {
    const interventions = await interventionsService.findNearbyInterventions(
      req.user.userId,
      radiusKm,
    );
    return res.status(200).json({ success: true, interventions });
  } catch (error) {
    return sendError(error, res, next);
  }
}

async function claim(req, res, next) {
  const radiusKm = getRadius(req.body && req.body.radiusKm);
  if (radiusKm === null) {
    return res.status(400).json({
      success: false,
      error: "radiusKm must be between 0.1 and 50.",
    });
  }
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ success: false, error: "Invalid intervention ID." });
  }

  try {
    const intervention = await interventionsService.claimIntervention(
      req.user.userId,
      req.params.id,
      radiusKm,
    );
    return res.status(200).json({ success: true, intervention });
  } catch (error) {
    return sendError(error, res, next);
  }
}

async function updateStatus(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ success: false, error: "Invalid intervention ID." });
  }
  if (!["in_progress", "completed"].includes(req.body && req.body.status)) {
    return res.status(400).json({
      success: false,
      error: "Status must be in_progress or completed.",
    });
  }

  try {
    const intervention = await interventionsService.updateInterventionStatus(
      req.user.userId,
      req.params.id,
      req.body.status,
    );
    return res.status(200).json({ success: true, intervention });
  } catch (error) {
    return sendError(error, res, next);
  }
}

async function addNote(req, res, next) {
  if (!isParticipantRole(req.user.role)) {
    return res.status(403).json({ success: false, error: "Access denied." });
  }

  const text = req.body && req.body.text;
  if (typeof text !== "string" || !text.trim() || text.trim().length > 1000) {
    return res.status(400).json({
      success: false,
      error: "Note text must contain between 1 and 1000 characters.",
    });
  }
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ success: false, error: "Invalid intervention ID." });
  }

  try {
    const note = await interventionsService.addInterventionNote(
      req.user.userId,
      req.user.role,
      req.params.id,
      text.trim(),
    );
    return res.status(201).json({ success: true, note });
  } catch (error) {
    return sendError(error, res, next);
  }
}

module.exports = {
  create,
  getMine,
  getById,
  findNearby,
  claim,
  updateStatus,
  addNote,
};