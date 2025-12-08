// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const salesRoutes = require("./routes/salesRoutes");
const filterRoutes = require("./routes/filterOptions");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.use("/api/sales", salesRoutes);
app.use("/api/filter", filterRoutes);

app.get("/", (req, res) => {
  res.send("TruEstate Backend API is running");
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
