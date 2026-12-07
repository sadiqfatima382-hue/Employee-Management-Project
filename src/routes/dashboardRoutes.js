const express = require("express");
const router = express.Router();

const checkUserAuth = require("../middleware/auth_middleware");
const authorizeRoles = require("../middleware/role_Middleware");
const DashboardController = require("../controllers/dashboardController");

router.get("/stats",checkUserAuth,DashboardController.getDashboardStats);

module.exports = router;