const Site = require("../models/Site");
const Sector = require("../models/Sector");
const Intervention = require("../models/Intervention");

function getSites(clientId) {
  return Site.find({ client: clientId });
}

async function createSite(clientId, siteData) {
  const sector = await Sector.findOne({
    _id: siteData.sector,
    active: true,
  });

  if (!sector) {
    return null;
  }

  return Site.create({
    name: siteData.name,
    address: siteData.address,
    sector: sector._id,
    location: siteData.location,
    client: clientId,
  });
}

async function updateSite(clientId, siteId, updates) {
  const site = await Site.findOne({ _id: siteId, client: clientId });

  if (!site) {
    const error = new Error("Site not found.");
    error.statusCode = 404;
    throw error;
  }

  const changesLocationOrSector = updates.location !== undefined || updates.sector !== undefined;

  if (
    changesLocationOrSector &&
    (await Intervention.exists({ site: site._id }))
  ) {
    const error = new Error(
      "The site's sector and location cannot be changed after its first intervention.",
    );
    error.statusCode = 404;
    throw error;
  }

  if (updates.sector !== undefined) {
    const activeSector = await Sector.exists({
      _id: updates.sector,
      active: true,
    });

    if (!activeSector) {
      const error = new Error(
        "The selected sector does not exist or is inactive.",
      );
      error.statusCode = 400;
      throw error;
    }

    site.sector = updates.sector;
  }

  if (updates.name !== undefined) {
    site.name = updates.name;
  }

  if (updates.address !== undefined) {
    site.address = updates.address;
  }

  if (updates.location !== undefined) {
    site.location = updates.location;
  }

  return site.save();
}

module.exports = { getSites, createSite, updateSite };