const mongoose = require("mongoose");
const statisticsService = require("../services/statistics.service");

async function getStatistics(req, res, next) {
  const period = req.query.period || "all";
  const sector = req.query.sector;

  const validPeriods = ["week", "month", "year", "all"];

  if (!validPeriods.includes(period)) {
    return res.status(400).json({
      success: false,
      error: "Invalid period filter.",
    });
  }

  if (sector && !mongoose.isObjectIdOrHexString(sector)) {
    return res.status(400).json({
      success: false,
      error: "Invalid sector ID.",
    });
  }

  try {
    const stats = await statisticsService.getClientStatistics(
      req.user.userId,
      period,
      sector,
    );
    return res.status(200).json({ success: true, statistics: stats });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getStatistics };
