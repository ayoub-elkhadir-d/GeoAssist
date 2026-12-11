const express = require("express");
const interventionController = require("../controllers/interventions.controller");
const {
  requireClient,
  requireTechnician,
} = require("../middlewares/role.middleware");
const authenticateToken = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", authenticateToken, requireClient, interventionController.create);
router.get("/", authenticateToken, interventionController.getMine);
router.get(
  "/proches",
  authenticateToken,
  requireTechnician,
  interventionController.findNearby,
);
router.get("/:id", authenticateToken, interventionController.getById);
router.patch(
  "/:id/prise-en-charge",
  authenticateToken,
  requireTechnician,
  interventionController.claim,
);
router.patch(
  "/:id/statut",
  authenticateToken,
  requireTechnician,
  interventionController.updateStatus,
);
router.post("/:id/notes", authenticateToken, interventionController.addNote);

module.exports = router;