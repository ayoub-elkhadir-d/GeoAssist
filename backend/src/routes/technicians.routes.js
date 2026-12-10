const express = require("express");
const techniciansController = require("../controllers/technicians.controller");
const { requireTechnician } = require("../middlewares/role.middleware");
const authenticateToken = require("../middlewares/auth.middleware");
const { validatePosition } = require("../validators/technician.validator");

const router = express.Router();

router.get(
  "/me",
  authenticateToken,
  requireTechnician,
  techniciansController.getMe,
);

router.patch(
  "/me/position",
  authenticateToken,
  requireTechnician,
  validatePosition,
  techniciansController.updatePosition,
);
router.patch(
  "/me/disponibilite",
  authenticateToken,
  requireTechnician,
  techniciansController.updateAvailability,
);

module.exports = router;
