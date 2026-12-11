const mongoose = require("mongoose");
const interventionsService = require("../services/interventions.service");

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
    if (error && Number.isInteger(error.statusCode)) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
      });
    }

    return next(error);
  }
}

module.exports = { create };