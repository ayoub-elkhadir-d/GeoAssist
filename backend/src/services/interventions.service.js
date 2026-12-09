const Intervention = require("../models/Intervention");
const Sector = require("../models/Sector");
const Site = require("../models/Site");
const User = require("../models/User");

function makeError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function createIntervention(clientId, data) {
  const site = await Site.findOne({
    _id: data.siteId,
    client: clientId,
  });

  if (!site) {
    throw makeError("Site not found.", 404);
  }

  const sector = await Sector.findOne({
    _id: site.sector,
    active: true,
  });

  if (!sector) {
    throw makeError("The site's sector does not exist or is inactive.", 400);
  }

  return Intervention.create({
    title: data.title,
    description: data.description,
    client: clientId,
    site: site._id,
    sector: sector._id,
    location: site.location,
    status: "open",
    history: [{ status: "open", actor: clientId }],
  });
}

function getMyInterventions(userId, role, filters) {
  const query = {};

  if (role === "client") {
    query.client = userId;
  } else {
    query.assignedTo = userId;
  }

  if (filters.status) query.status = filters.status;
  if (filters.sector) query.sector = filters.sector;

  return Intervention.find(query)
    .populate("site", "name address")
    .populate("sector", "name code")
    .sort({ createdAt: -1 });
}

async function getInterventionById(userId, role, interventionId) {
  const query = { _id: interventionId };

  if (role === "client") {
    query.client = userId;
  } else {
    query.assignedTo = userId;
  }

  const intervention = await Intervention.findOne(query)
    .populate("site", "name address")
    .populate("sector", "name code")
    .populate("client", "name")
    .populate("assignedTo", "name")
    .populate("history.actor", "name role")
    .populate("notes.author", "name role");

  if (!intervention) {
    throw makeError("Intervention not found.", 404);
  }

  return intervention;
}

module.exports = {
  createIntervention,
  getMyInterventions,
  getInterventionById,
};
