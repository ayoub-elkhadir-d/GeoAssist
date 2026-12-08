const express = require("express");
const authController = require("../controllers/auth.controller");
const authenticateToken = require("../middlewares/auth.middleware");
const { validateLogin } = require("../validators/auth.validator");

const router = express.Router();

router.post("/login", validateLogin, authController.login);
router.post("/logout", authenticateToken, authController.logout);
router.get("/me", authenticateToken, authController.getMe);

module.exports = router;
