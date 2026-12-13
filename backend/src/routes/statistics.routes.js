const express = require("express");
const statisticsController = require("../controllers/statistics.controller");
const authenticateToken = require("../middlewares/auth.middleware");
const { requireClient } = require("../middlewares/role.middleware");

const router = express.Router();

router.get(
  "/secteurs",
  authenticateToken,
  requireClient,
  statisticsController.getStatistics,
);

module.exports = router;
