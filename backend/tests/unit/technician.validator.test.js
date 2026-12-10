const test = require("node:test");
const assert = require("node:assert/strict");
const { validatePosition } = require("../../src/validators/technician.validator");

function validatePositionForTest(position) {
  let statusCode = null;
  const request = { body: { position } };
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json() {
      return this;
    },
  };

  let nextCalled = false;
  validatePosition(request, response, function () {
    nextCalled = true;
  });

  return { statusCode, nextCalled };
}

test("technician position rejects coordinates outside longitude and latitude bounds", function () {
  const result = validatePositionForTest({
    type: "Point",
    coordinates: [181, 91],
  });

  assert.equal(result.statusCode, 400);
  assert.equal(result.nextCalled, false);
});

test("technician position accepts valid longitude and latitude bounds", function () {
  const result = validatePositionForTest({
    type: "Point",
    coordinates: [-6.8498, 34.0209],
  });

  assert.equal(result.statusCode, null);
  assert.equal(result.nextCalled, true);
});
