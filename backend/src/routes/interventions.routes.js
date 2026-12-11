const express = require("express");
const interventionController = require("../controllers/interventions.controller");
const { requireClient } = require("../middlewares/role.middleware");
const authenticateToken = require("../middlewares/auth.middleware");

const router = express.Router();

router.post(
  "/",
  authenticateToken,
  requireClient,
  interventionController.create,
);

module.exports = router;