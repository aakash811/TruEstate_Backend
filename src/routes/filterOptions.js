// src/routes/filterOptions.js
const express = require("express");
const router = express.Router();
const Sale = require("../models/Sale");

router.get("/", async (req, res) => {
  try {
    const regions = await Sale.distinct("Customer Region");
    const genders = await Sale.distinct("Gender");
    const categories = await Sale.distinct("Product Category");
    const paymentMethods = await Sale.distinct("Payment Method");

    const rawTags = await Sale.distinct("Tags");
    const tagSet = new Set();

    rawTags.forEach((t) => {
      if (!t) return;
      t.split(",")
        .map((x) => x.trim())
        .forEach((x) => {
          if (x) tagSet.add(x);
        });
    });

    const tags = Array.from(tagSet).sort();

    res.json({
      regions: regions.filter(Boolean).sort(),
      genders: genders.filter(Boolean).sort(),
      categories: categories.filter(Boolean).sort(),
      tags,
      paymentMethods: paymentMethods.filter(Boolean).sort(),
    });
  } catch (err) {
    console.error("Error fetching filter options:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
