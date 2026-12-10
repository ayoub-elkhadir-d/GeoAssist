const User = require("../models/User");

async function getTechnician(technicianId) {
  const technician = await User.findOne({
    _id: technicianId,
    role: "technician",
  }).select("name email available position positionUpdatedAt activeIntervention");

  if (!technician) {
    const error = new Error("Technician not found.");
    error.statusCode = 404;
    throw error;
  }

  return technician;
}

async function updatePosition(technicianId, position) {
  const technician = await User.findOneAndUpdate(
    { _id: technicianId, role: "technician" },
    { $set: { position, positionUpdatedAt: new Date() } },
    { new: true, runValidators: true },
  ).select("position positionUpdatedAt available");

  if (!technician) {
    const error = new Error("Technician not found.");
    error.statusCode = 404;
    throw error;
  }

  return technician;
}

async function updateAvailability(technicianId, available) {
  if (available) {
    const technicianProfile = await User.findOne({
      _id: technicianId,
      role: "technician",
    }).select("position");

    if (
      !technicianProfile ||
      !technicianProfile.position ||
      !Array.isArray(technicianProfile.position.coordinates) ||
      technicianProfile.position.coordinates.length !== 2
    ) {
      const error = new Error("Save your position before becoming available.");
      error.statusCode = 409;
      throw error;
    }
  }

  const technician = await User.findOneAndUpdate(
    { _id: technicianId, role: "technician" },
    { $set: { available } },
    { new: true, runValidators: true },
  ).select("available");

  if (!technician) {
    const error = new Error("Technician not found.");
    error.statusCode = 404;
    throw error;
  }

  return technician;
}

module.exports = { getTechnician, updatePosition, updateAvailability };
