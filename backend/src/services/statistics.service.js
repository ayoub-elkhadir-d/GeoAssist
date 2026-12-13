const mongoose = require("mongoose");
const Intervention = require("../models/Intervention");

function getPeriodStart(period) {
  if (period === "week") {
    return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  }
  if (period === "month") {
    return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }
  if (period === "year") {
    return new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
  }
  return null;
}

async function getClientStatistics(clientId, period, sector) {
  const match = {
    client: new mongoose.Types.ObjectId(clientId),
  };

  const periodStart = getPeriodStart(period);
  if (periodStart) {
    match.createdAt = { $gte: periodStart };
  }

  if (sector) {
    match.sector = new mongoose.Types.ObjectId(sector);
  }

  const results = await Intervention.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$sector",
        total: { $sum: 1 },
        completed: {
          $sum: {
            $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
          },
        },
        averageMinutes: {
          $avg: {
            $cond: [
              { $and: [
                { $eq: ["$status", "completed"] },
                { $ne: ["$closedAt", null] },
              ] },
              {
                $divide: [
                  { $subtract: ["$closedAt", "$createdAt"] },
                  60000,
                ],
              },
              "$$REMOVE",
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: "sectors",
        localField: "_id",
        foreignField: "_id",
        as: "sector",
      },
    },
    {
      $unwind: {
        path: "$sector",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 0,
        sectorId: "$_id",
        name: {
          $ifNull: ["$sector.name", "Secteur historique"],
        },
        total: 1,
        completed: 1,
        averageResolutionMinutes: {
          $cond: [
            { $ne: ["$averageMinutes", null] },
            { $round: ["$averageMinutes", 0] },
            null,
          ],
        },
      },
    },
    { $sort: { name: 1 } },
  ]);

  return {
    period,
    sectors: results,
  };
}

module.exports = { getClientStatistics };
