const express = require("express");
const router = express.Router();
const Sale = require("../models/Sale");
const normalize = require("../utils/normalizeSale");

router.get("/", async (req, res) => {
  try {
    let {
      search = "",
      regions = "",
      genders = "",
      ageMin = "",
      ageMax = "",
      categories = "",
      tags = "",
      paymentMethods = "",
      sortBy = "date",
      sortOrder = "desc",
      page = 1,
      pageSize = 10,
    } = req.query;

    const pageNum = Number(page) || 1;
    const pageSizeNum = Number(pageSize) || 10;
    const skip = (pageNum - 1) * pageSizeNum;

    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { "Customer Name": regex },
        { "Customer ID": regex },
        { "Phone Number": regex },
      ];
    }

    if (regions) {
      filter["Customer Region"] = regions;
    }

    if (genders) {
      filter.Gender = genders;
    }

    if (ageMin || ageMax) {
      filter.Age = {};
      if (ageMin) filter.Age.$gte = Number(ageMin);
      if (ageMax) filter.Age.$lte = Number(ageMax);
    }

    if (categories) {
      filter["Product Category"] = categories;
    }

    if (tags) {
      filter.Tags = { $regex: tags, $options: "i" };
    }

    if (paymentMethods) {
      filter["Payment Method"] = paymentMethods;
    }

    const sortMap = {
      date: "Date",
      customerName: "Customer Name",
      quantity: "Quantity",
    };

    const sortField = sortMap[sortBy] || "Date";
    const sortDirection = sortOrder === "asc" ? 1 : -1;

    // Debug (optional)
    // console.log("FILTER:", filter, "SORT:", sortField, sortDirection);

    const total = await Sale.countDocuments(filter);

    const docs = await Sale.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(pageSizeNum);

    const normalized = docs.map((doc) => normalize(doc));

    res.json({
      data: normalized,
      meta: {
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages: Math.ceil(total / pageSizeNum),
      },
    });
  } catch (err) {
    console.error("Error fetching sales:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
