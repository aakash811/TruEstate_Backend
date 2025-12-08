const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const salesRoutes = require("./routes/salesRoutes");
const filterOptions = require("./routes/filterOptions");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use("/api/sales", salesRoutes);
app.use("/api", filterOptions);


app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
