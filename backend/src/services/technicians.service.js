const User = require("../models/User");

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

module.exports = { updatePosition, updateAvailability };
