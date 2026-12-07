const express = require ("express");
const router =  express.Router();
const checkUserAuth = require("../middleware/auth_middleware.js")

 const usercontroller = require("../controllers/authController.js");
  
  router.post("/register", usercontroller.userRegistration);
  router.post("/login", usercontroller.userLogin);
  router.post("/forgetpassword", usercontroller.sendUserPasswordResetEmail)
  router.post("/Resetpassword/:id/:token", usercontroller.userPasswordReset)
  
  router.post("/changepassword",checkUserAuth, usercontroller.changeUserPassword);
  router.get("/loggeduser",checkUserAuth,usercontroller.loggeduser)
//   router.use("/changepassword", checkUserAuth)
  module.exports=router;