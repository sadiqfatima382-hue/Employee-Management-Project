const express = require("express");
const router = express.Router();
const checkUserAuth = require("../middleware/auth_middleware");
const authorizeRoles = require("../middleware/role_middleware");
const EmployeeController = require("../controllers/employeeController");
const upload = require("../middleware/upload");

router.post("/create",checkUserAuth,authorizeRoles("ADMIN"),upload.single("profileImage"),EmployeeController.createEmployee);

router.get("/all", checkUserAuth, authorizeRoles("ADMIN"), EmployeeController.getAllEmployees);

// Put profile routes first
router.get("/profile", checkUserAuth, EmployeeController.getMyProfile);
router.put("/profile", checkUserAuth, EmployeeController.updateMyProfile);

// Then dynamic id routes
router.get("/:id", checkUserAuth, authorizeRoles("ADMIN"), EmployeeController.getEmployeeById);
router.put("/:id", checkUserAuth, authorizeRoles("ADMIN"), upload.single("profileImage"), EmployeeController.updateEmployee);
// router.put("/:id",upload.single("image"),employeeController.updateEmployee);
router.delete("/:id", checkUserAuth, authorizeRoles("ADMIN"), EmployeeController.deleteEmployee);
module.exports = router;