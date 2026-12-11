const express = require("express");
const techniciansController = require("../controllers/technicians.controller");
const { requireTechnician } = require("../middlewares/role.middleware");
const authenticateToken = require("../middlewares/auth.middleware");

const router = express.Router();

router.patch(
  "/me/position",
  authenticateToken,
  requireTechnician,
  techniciansController.updatePosition,
);
router.patch(
  "/me/disponibilite",
  authenticateToken,
  requireTechnician,
  techniciansController.updateAvailability,
);

module.exports = router;
