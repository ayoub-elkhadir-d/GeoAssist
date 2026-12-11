const Intervention = require("../models/Intervention");
const Sector = require("../models/Sector");
const Site = require("../models/Site");

async function createIntervention(clientId, data) {
  const site = await Site.findOne({
    _id: data.siteId,
    client: clientId,
  });

  if (!site) {
    const error = new Error("Site not found.");
    error.statusCode = 404;
    throw error;
  }

  const sector = await Sector.findOne({
    _id: site.sector,
    active: true,
  });

  if (!sector) {
    const error = new Error("The site's sector does not exist or is inactive.");
    error.statusCode = 400;
    throw error;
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

module.exports = { createIntervention };
