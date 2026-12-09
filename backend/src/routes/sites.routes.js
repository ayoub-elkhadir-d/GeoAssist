const express = require("express");
const router = express.Router();

const sitesController = require("../controllers/sites.controller");
const { requireClient } = require("../middlewares/role.middleware");
const authenticateToken = require("../middlewares/auth.middleware");
const { validateSiteCreate } = require("../validators/site.validator");

router.post("/", authenticateToken, requireClient, validateSiteCreate, sitesController.createSite);
router.get("/", authenticateToken, requireClient, sitesController.getMySites);
router.patch("/:id", authenticateToken, requireClient, sitesController.updateSite);

module.exports = router;