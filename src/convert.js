const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const Database = require("better-sqlite3");

// 📌 Initialize SQLite Database
const db = new Database("sales.db");

// 📌 Create full table with 26 fields
db.exec(`
CREATE TABLE IF NOT EXISTS sales (
  transactionId TEXT,
  date TEXT,
  customerId TEXT,
  customerName TEXT,
  phoneNumber TEXT,
  gender TEXT,
  age INTEGER,
  customerRegion TEXT,
  customerType TEXT,
  productId TEXT,
  productName TEXT,
  brand TEXT,
  productCategory TEXT,
  tags TEXT,
  quantity INTEGER,
  pricePerUnit REAL,
  discountPercentage REAL,
  totalAmount REAL,
  finalAmount REAL,
  paymentMethod TEXT,
  orderStatus TEXT,
  deliveryType TEXT,
  storeId TEXT,
  storeLocation TEXT,
  salespersonId TEXT,
  employeeName TEXT
);
`);

const insert = db.prepare(`
INSERT INTO sales VALUES (
  ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?
)
`);

console.log("🚀 Starting CSV import...");

// ⭐ SUPER FAST MODE — Use SQLite transaction
db.exec("BEGIN TRANSACTION");

let count = 0;

fs.createReadStream(path.join(__dirname, "data", "truestate_assignment_dataset.csv"))
  .pipe(csv())
  .on("data", (row) => {
    insert.run(
      row["Transaction ID"],
      row["Date"],
      row["Customer ID"],
      row["Customer Name"],
      row["Phone Number"],
      row["Gender"],
      Number(row["Age"]) || null,
      row["Customer Region"],
      row["Customer Type"],
      row["Product ID"],
      row["Product Name"],
      row["Brand"],
      row["Product Category"],
      row["Tags"] ? JSON.stringify(row["Tags"].split(",").map(t => t.trim())) : "[]",
      Number(row["Quantity"]) || 0,
      Number(row["Price per Unit"]) || 0,
      Number(row["Discount Percentage"]) || 0,
      Number(row["Total Amount"]) || 0,
      Number(row["Final Amount"]) || 0,
      row["Payment Method"],
      row["Order Status"],
      row["Delivery Type"],
      row["Store ID"],
      row["Store Location"],
      row["Salesperson ID"],
      row["Employee Name"]
    );

    count++;
    if (count % 50000 === 0) {
      console.log(`Inserted ${count} rows...`);
    }
  })
  .on("end", () => {
    db.exec("COMMIT");
    console.log(`✅ CSV → SQLite complete! Inserted ${count} rows.`);
  })
  .on("error", (err) => {
    console.error("❌ ERROR:", err);
  });
