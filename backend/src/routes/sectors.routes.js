const express =require("express")
const sectorscontroller = require("../controllers/sectors.controller");
const authenticateToken   = require("../middlewares/auth.middleware")
const {requireClient} = require("../middlewares/role.middleware")
const router = express.Router()

router.get("/",authenticateToken,requireClient,sectorscontroller.getSectors);

module.exports = router;

//