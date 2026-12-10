const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const User = require("../../src/models/User");
const techniciansService = require("../../src/services/technicians.service");

test("availability requires a saved technician position", async function () {
  const technicianId = new mongoose.Types.ObjectId();
  const originalFindOne = User.findOne;

  User.findOne = function () {
    return {
      select: async function () {
        return {
          _id: technicianId,
          position: null,
        };
      },
    };
  };

  try {
    await assert.rejects(
      techniciansService.updateAvailability(technicianId, true),
      /Save your position/,
    );
  } finally {
    User.findOne = originalFindOne;
  }
});
