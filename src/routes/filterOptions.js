const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const router = express.Router();

const db = new sqlite3.Database("./sales.db");

// Helper to get unique values
function getDistinct(columnName) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT DISTINCT ${columnName} FROM sales 
       WHERE ${columnName} IS NOT NULL AND ${columnName} != ''`,
      [],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows.map(r => r[columnName]));
      }
    );
  });
}

async function getDistinctTags() {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT DISTINCT tags FROM sales 
       WHERE tags IS NOT NULL AND tags != ''`,
      [],
      (err, rows) => {
        if (err) return reject(err);

        const tagSet = new Set();

        rows.forEach(row => {
          let raw = row.tags;

          try {
            if (raw.startsWith("[") && raw.endsWith("]")) {
              const parsed = JSON.parse(raw);
              parsed.forEach(t => tagSet.add(t.trim()));
            } else {
              raw.split(",")
                .map(t => t.replace(/"/g, "").trim())
                .forEach(tag => tagSet.add(tag));
            }
          } catch (e) {
            raw.split(",")
              .map(t => t.replace(/"/g, "").trim())
              .forEach(tag => tagSet.add(tag));
          }
        });

        resolve([...tagSet].sort());
      }
    );
  });
}



router.get("/filter", async (req, res) => {
  try {
    const regions = await getDistinct("customerRegion");
    const genders = await getDistinct("gender");
    const categories = await getDistinct("productCategory");
    const tags = await getDistinctTags();
    console.log("Tags:", tags);
    const paymentMethods = await getDistinct("paymentMethod");

    res.json({
      regions,
      genders,
      categories,
      tags,
      paymentMethods
    });

  } catch (err) {
    console.log("Filter error:", err);
    res.status(500).json({ error: "Failed to load filter options" });
  }
});

module.exports = router;
