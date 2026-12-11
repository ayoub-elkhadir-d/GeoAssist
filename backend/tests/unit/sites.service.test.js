const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Site = require("../../src/models/Site");
const Intervention = require("../../src/models/Intervention");
const sitesService = require("../../src/services/sites.service");

test("site sector and location stay locked after the first intervention", async function () {
  const clientId = new mongoose.Types.ObjectId();
  const siteId = new mongoose.Types.ObjectId();
  const originalFindOne = Site.findOne;
  const originalExists = Intervention.exists;

  Site.findOne = async function () {
    return { _id: siteId, client: clientId };
  };
  Intervention.exists = async function () {
    return { _id: new mongoose.Types.ObjectId() };
  };

  try {
    await assert.rejects(
      sitesService.updateSite(clientId, siteId, {
        location: {
          type: "Point",
          coordinates: [-6.8498, 34.0209],
        },
      }),
      function (error) {
        assert.equal(error.statusCode, 409);
        return /cannot be changed/.test(error.message);
      },
    );
  } finally {
    Site.findOne = originalFindOne;
    Intervention.exists = originalExists;
  }
});
