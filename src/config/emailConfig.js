const dotenv = require("dotenv");
dotenv.config()
const nodemailer = require("nodemailer");

let transpoter = nodemailer.createTransport({
    host:process.env.EMAIL_HOST,
    port:process.env.EMAIL_PORT,
  secure: false, 
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})
module.exports=transpoter;