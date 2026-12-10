const express = require("express");
const router = express.Router();

const sitesController = require("../controllers/sites.controller");
const { requireClient } = require("../middlewares/role.middleware");
const authenticateToken = require("../middlewares/auth.middleware");

router.post("/", authenticateToken, requireClient, sitesController.createSite);
router.get("/", authenticateToken, requireClient, sitesController.getMySites);
router.patch("/:id", authenticateToken, requireClient, sitesController.updateSite);

module.exports = router;