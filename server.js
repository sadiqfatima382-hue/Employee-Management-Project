// const express = require ("express");

// const app = express();
// const PORT = 5000;

// app.use (express.json());
// app.get ("/",(req,res) => {
//  res.json({
//     message:"Api running"
//  });
// });

// app.listen(PORT, ()=>{
//     console.log(`Server is running on ${PORT}`);

// });

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();
const router = require("./src/routes/authroutes.js")
const employeeRoutes = require("./src/routes/employeeRoutes.js");
const dashboardRoutes = require("./src/routes/dashboardRoutes.js");


const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/user", router)

app.use("/api/employee", employeeRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "API Running"
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});