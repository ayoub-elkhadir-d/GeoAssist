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

async function getEligibleTechnician(technicianId) {
  const technician = await User.findOne({
    _id: technicianId,
    role: "technician",
  });

  if (!technician) {
    throw makeError("Technician not found.", 404);
  }
  if (!technician.available) {
    throw makeError("Set yourself as available first.", 409);
  }
  if (
    !technician.position ||
    !Array.isArray(technician.position.coordinates) ||
    technician.position.coordinates.length !== 2
  ) {
    throw makeError(
      "Save your position before searching or claiming work.",
      409,
    );
  }
  const activeMission = await Intervention.exists({
    assignedTo: technicianId,
    status: { $in: ["assigned", "in_progress"] },
  });
  if (technician.activeIntervention || activeMission) {
    throw makeError("Finish your active intervention first.", 409);
  }

  return technician;
}

async function findNearbyInterventions(technicianId, radiusKm) {
  const technician = await getEligibleTechnician(technicianId);
  return Intervention.aggregate([
    {
      $geoNear: {
        near: technician.position,
        key: "location",
        distanceField: "distanceMeters",
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: { status: "open" },
      },
    },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    { $unwind: "$site" },
    {
      $lookup: {
        from: "sectors",
        localField: "sector",
        foreignField: "_id",
        as: "sector",
      },
    },
    { $unwind: "$sector" },
    {
      $project: {
        _id: 1,
        title: 1,
        siteName: "$site.name",
        sector: "$sector.name",
        location: 1,
        distanceKm: { $divide: ["$distanceMeters", 1000] },
      },
    },
    { $limit: 5 },
  ]);
}

async function claimIntervention(technicianId, interventionId, radiusKm) {
  const technician = await getEligibleTechnician(technicianId);
  const reservation = await User.findOneAndUpdate(
    {
      _id: technicianId,
      role: "technician",
      available: true,
      activeIntervention: null,
    },
    { $set: { activeIntervention: interventionId } },
    { new: true },
  );

  if (!reservation) {
    throw makeError(
      "Technician is unavailable or already has an active intervention.",
      409,
    );
  }

  const radiusRadians = radiusKm / 6378.1;
  try {
    const intervention = await Intervention.findOneAndUpdate(
      {
        _id: interventionId,
        status: "open",
        location: {
          $geoWithin: {
            $centerSphere: [technician.position.coordinates, radiusRadians],
          },
        },
      },
      {
        $set: { status: "assigned", assignedTo: technicianId },
        $push: { history: { status: "assigned", actor: technicianId } },
      },
      { new: true, runValidators: true },
    );

    if (!intervention) {
      throw makeError(
        "Intervention is no longer available or is outside your radius.",
        409,
      );
    }

    return intervention;
  } catch (error) {
    await User.updateOne(
      { _id: technicianId, activeIntervention: interventionId },
      { $set: { activeIntervention: null } },
    );
    throw error;
  }
}

async function updateInterventionStatus(technicianId, interventionId, status) {
  const current = await Intervention.findOne({
    _id: interventionId,
    assignedTo: technicianId,
  });

  if (!current) {
    throw makeError("Intervention not found.", 404);
  }

  let validTransition = false;
  if (current.status === "assigned" && status === "in_progress") {
    validTransition = true;
  }
  if (current.status === "in_progress" && status === "completed") {
    validTransition = true;
  }

  if (!validTransition) {
    throw makeError("Invalid status transition.", 409);
  }

  const update = {
    $set: { status },
    $push: { history: { status, actor: technicianId } },
  };
  if (status === "completed") update.$set.closedAt = new Date();

  const intervention = await Intervention.findOneAndUpdate(
    { _id: interventionId, assignedTo: technicianId, status: current.status },
    update,
    { new: true, runValidators: true },
  );

  if (!intervention) {
    throw makeError("Intervention status changed; reload and try again.", 409);
  }

  if (status === "completed") {
    await User.updateOne(
      { _id: technicianId, activeIntervention: interventionId },
      { $set: { activeIntervention: null } },
    );
  }

  return intervention;
}

async function addInterventionNote(userId, role, interventionId, text) {
  const query = {
    _id: interventionId,
    status: { $ne: "completed" },
  };

  if (role === "client") {
    query.client = userId;
  } else {
    query.assignedTo = userId;
  }

  const intervention = await Intervention.findOneAndUpdate(
    query,
    { $push: { notes: { text, author: userId } } },
    { new: true, runValidators: true },
  );

  if (!intervention) {
    const found = await Intervention.exists({ _id: interventionId });
    if (!found) {
      throw makeError("Intervention not found.", 404);
    }
    throw makeError("You cannot add a note to this intervention.", 403);
  }

  return intervention.notes[intervention.notes.length - 1];
}

module.exports = {
  createIntervention,
  getMyInterventions,
  getInterventionById,
  findNearbyInterventions,
  claimIntervention,
  updateInterventionStatus,
  addInterventionNote,
};
