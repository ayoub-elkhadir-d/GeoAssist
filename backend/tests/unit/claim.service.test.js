const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const User = require("../../src/models/User");
const Intervention = require("../../src/models/Intervention");
const interventionsService = require("../../src/services/interventions.service");

test("a failed out-of-radius claim releases the technician reservation", async function () {
  const technicianId = new mongoose.Types.ObjectId();
  const interventionId = new mongoose.Types.ObjectId();
  const originalFindOne = User.findOne;
  const originalExists = Intervention.exists;
  const originalReservation = User.findOneAndUpdate;
  const originalClaim = Intervention.findOneAndUpdate;
  const originalRollback = User.updateOne;

  User.findOne = async function () {
    return {
      _id: technicianId,
      available: true,
      activeIntervention: null,
      position: {
        type: "Point",
        coordinates: [-6.8498, 34.0209],
      },
    };
  };
  Intervention.exists = async function () {
    return null;
  };
  User.findOneAndUpdate = async function () {
    return { _id: technicianId };
  };
  Intervention.findOneAndUpdate = async function () {
    return null;
  };
  let rollbackPerformed = false;
  User.updateOne = async function (query, update) {
    assert.equal(query.activeIntervention, interventionId);
    assert.equal(update.$set.activeIntervention, null);
    rollbackPerformed = true;
  };

  try {
    await assert.rejects(
      interventionsService.claimIntervention(
        technicianId,
        interventionId,
        5,
      ),
      /outside your radius/,
    );
    assert.equal(rollbackPerformed, true);
  } finally {
    User.findOne = originalFindOne;
    Intervention.exists = originalExists;
    User.findOneAndUpdate = originalReservation;
    Intervention.findOneAndUpdate = originalClaim;
    User.updateOne = originalRollback;
  }
});
