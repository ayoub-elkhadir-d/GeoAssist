const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const User = require("../../src/models/User");
const Intervention = require("../../src/models/Intervention");
const interventionsService = require("../../src/services/interventions.service");

test("a valid claim prepares the assigned status and history", async function () {
  const technicianId = new mongoose.Types.ObjectId();
  const interventionId = new mongoose.Types.ObjectId();
  const technician = {
    _id: technicianId,
    available: true,
    position: {
      type: "Point",
      coordinates: [-6.8498, 34.0209],
    },
  };

  const originalFindOne = User.findOne;
  const originalExists = Intervention.exists;
  const originalReservation = User.findOneAndUpdate;
  const originalClaim = Intervention.findOneAndUpdate;

  User.findOne = async function () {
    return technician;
  };
  Intervention.exists = async function () {
    return null;
  };
  User.findOneAndUpdate = async function () {
    return technician;
  };
  Intervention.findOneAndUpdate = async function (query, update) {
    assert.equal(update.$set.status, "assigned");
    assert.equal(update.$set.assignedTo, technicianId);
    assert.equal(update.$push.history.status, "assigned");
    assert.equal(update.$push.history.actor, technicianId);
    return { _id: interventionId, status: "assigned" };
  };

  try {
    const result = await interventionsService.claimIntervention(
      technicianId,
      interventionId,
      5,
    );
    assert.equal(result.status, "assigned");
  } finally {
    User.findOne = originalFindOne;
    Intervention.exists = originalExists;
    User.findOneAndUpdate = originalReservation;
    Intervention.findOneAndUpdate = originalClaim;
  }
});

test("an unavailable or occupied technician cannot take a new intervention", async function (context) {
  await context.test("technician is unavailable", async function () {
    const technicianId = new mongoose.Types.ObjectId();
    const originalFindOne = User.findOne;

    User.findOne = async function () {
      return {
        _id: technicianId,
        available: false,
        position: {
          type: "Point",
          coordinates: [-6.8498, 34.0209],
        },
      };
    };

    try {
      await assert.rejects(
        interventionsService.claimIntervention(
          technicianId,
          new mongoose.Types.ObjectId(),
          5,
        ),
        /available/,
      );
    } finally {
      User.findOne = originalFindOne;
    }
  });

  await context.test("technician already has an active intervention", async function () {
    const technicianId = new mongoose.Types.ObjectId();
    const originalFindOne = User.findOne;
    const originalReservation = User.findOneAndUpdate;
    const originalExists = Intervention.exists;

    User.findOne = async function () {
      return {
        _id: technicianId,
        available: true,
        activeIntervention: new mongoose.Types.ObjectId(),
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
      return null;
    };

    try {
      await assert.rejects(
        interventionsService.claimIntervention(
          technicianId,
          new mongoose.Types.ObjectId(),
          5,
        ),
        /active intervention/,
      );
    } finally {
      User.findOne = originalFindOne;
      Intervention.exists = originalExists;
      User.findOneAndUpdate = originalReservation;
    }
  });
});

test("an assigned intervention cannot be completed directly", async function () {
  const technicianId = new mongoose.Types.ObjectId();
  const interventionId = new mongoose.Types.ObjectId();
  const originalFindOne = Intervention.findOne;

  Intervention.findOne = async function () {
    return {
      _id: interventionId,
      status: "assigned",
    };
  };

  try {
    await assert.rejects(
      interventionsService.updateInterventionStatus(
        technicianId,
        interventionId,
        "completed",
      ),
      /transition/,
    );
  } finally {
    Intervention.findOne = originalFindOne;
  }
});

test("a completed intervention cannot receive a new note", async function () {
  const interventionId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const originalFindOneAndUpdate = Intervention.findOneAndUpdate;
  const originalExists = Intervention.exists;

  Intervention.findOneAndUpdate = async function () {
    return null;
  };
  Intervention.exists = async function () {
    return { _id: interventionId };
  };

  try {
    await assert.rejects(
      interventionsService.addInterventionNote(
        userId,
        "client",
        interventionId,
        "This note must be rejected.",
      ),
      /cannot add a note/,
    );
  } finally {
    Intervention.findOneAndUpdate = originalFindOneAndUpdate;
    Intervention.exists = originalExists;
  }
});

test("an in-progress intervention can be completed and releases the technician", async function () {
  const technicianId = new mongoose.Types.ObjectId();
  const interventionId = new mongoose.Types.ObjectId();
  const originalFindOne = Intervention.findOne;
  const originalFindOneAndUpdate = Intervention.findOneAndUpdate;
  const originalUserUpdateOne = User.updateOne;

  Intervention.findOne = async function () {
    return {
      _id: interventionId,
      status: "in_progress",
    };
  };
  Intervention.findOneAndUpdate = async function (query, update) {
    assert.equal(update.$set.status, "completed");
    assert.ok(update.$set.closedAt instanceof Date);
    return { _id: interventionId, status: "completed" };
  };
  User.updateOne = async function (query, update) {
    assert.equal(query.activeIntervention, interventionId);
    assert.equal(update.$set.activeIntervention, null);
    return { acknowledged: true };
  };

  try {
    const result = await interventionsService.updateInterventionStatus(
      technicianId,
      interventionId,
      "completed",
    );
    assert.equal(result.status, "completed");
  } finally {
    Intervention.findOne = originalFindOne;
    Intervention.findOneAndUpdate = originalFindOneAndUpdate;
    User.updateOne = originalUserUpdateOne;
  }
});
