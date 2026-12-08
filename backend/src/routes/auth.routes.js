const express = require('express')
const authControler =require("../controllers/auth.controller")

const roter =express.Router()

roter.post("/login",authControler.login)
roter.post("/logout",authControler.logout)


module.exports = roter
