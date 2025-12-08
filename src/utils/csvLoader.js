const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse");

function loadSalesData() {
  return new Promise((resolve, reject) => {
    const filePath = path.join(__dirname, "..", "data", "truestate_assignment_dataset.csv");

    const records = [];
    let counter = 1;

    fs.createReadStream(filePath)
      .pipe(parse({ columns: true, trim: true }))
      .on("data", (row) => {
        records.push({
          transactionId: row["Transaction ID"]?.trim() || null, 
          date: row["Date"] ? new Date(row["Date"]) : null,

          customerId: row["Customer ID"],
          customerName: row["Customer Name"].trim(),
          phoneNumber: row["Phone Number"].trim(),
          gender: row["Gender"].trim(),
          age: row["Age"].trim() ? Number(row["Age"]) : null,
          customerRegion: row["Customer Region"].trim(),
          productId: row["Product ID"].trim(),
          productName: row["Product Name"].trim(),
          brand: row["Brand"].trim(),
          productCategory: row["Product Category"].trim(),
          tags: row["Tags"].trim()
            ? row["Tags"].split(",").map((t) => t.trim())
            : [],

          quantity: Number(row["Quantity"]),
          pricePerUnit: Number(row["Price per Unit"]),
          discountPercentage: Number(row["Discount Percentage"]),
          totalAmount: Number(row["Total Amount"]),
          finalAmount: Number(row["Final Amount"]),

          paymentMethod: row["Payment Method"],
          orderStatus: row["Order Status"],
          deliveryType: row["Delivery Type"],
          storeId: row["Store ID"],
          storeLocation: row["Store Location"],
          salespersonId: row["Salesperson ID"],
          employeeName: row["Employee Name"],
        });
      })
      .on("end", () => {
        console.log(`Loaded ${records.length} sales records`);
        resolve(records);
      })
      .on("error", (err) => reject(err));
  });
}

module.exports = { loadSalesData };
