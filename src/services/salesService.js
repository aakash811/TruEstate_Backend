// backend/src/services/salesService.js
const Database = require("better-sqlite3");

// Connect SQLite DB
const db = new Database("sales.db", { verbose: console.log });

// No init needed since we no longer load CSV into memory
async function initSalesService() {
  console.log("SQLite DB Loaded.");
}

/**
 * Build WHERE conditions safely
 */
function buildWhere(query, params) {
  const where = [];

  // SEARCH (name or phone)
  if (query.search) {
    where.push("(LOWER(customerName) LIKE LOWER(?) OR phoneNumber LIKE ?)");
    params.push(`%${query.search}%`, `%${query.search}%`);
  }

  // REGION
  if (query.regions) {
    where.push("customerRegion = ?");
    params.push(query.regions);
  }

  // GENDER
  if (query.genders) {
    where.push("gender = ?");
    params.push(query.genders);
  }

  // AGE RANGE
  if (query.ageMin) {
    where.push("age >= ?");
    params.push(Number(query.ageMin));
  }
  if (query.ageMax) {
    where.push("age <= ?");
    params.push(Number(query.ageMax));
  }

  // CATEGORY
  if (query.categories) {
    where.push("productCategory = ?");
    params.push(query.categories);
  }

  // TAGS (CSV stored JSON string)
  if (query.tags) {
    where.push("tags LIKE ?");
    params.push(`%${query.tags}%`);
  }

  // PAYMENT METHOD
  if (query.paymentMethods) {
    where.push("paymentMethod = ?");
    params.push(query.paymentMethods);
  }

  return where.length ? "WHERE " + where.join(" AND ") : "";
}

function getSales(query) {
  const params = [];

  // Build WHERE clause
  const whereSQL = buildWhere(query, params);

  // Sorting
  let sortSQL = "ORDER BY date DESC";
  if (query.sortBy === "customerName")
    sortSQL = `ORDER BY customerName ${query.sortOrder}`;
  else if (query.sortBy === "quantity")
    sortSQL = `ORDER BY quantity ${query.sortOrder}`;
  else if (query.sortBy === "date")
    sortSQL = `ORDER BY date ${query.sortOrder}`;

  // Pagination
  const page = Number(query.page) || 1;
  const limit = Number(query.pageSize) || 10;
  const offset = (page - 1) * limit;

  // COUNT total rows
  const countQuery = db.prepare(`SELECT COUNT(*) as total FROM sales ${whereSQL}`);
  const total = countQuery.get(...params).total;
  const totalPages = Math.ceil(total / limit);

  // Fetch paginated rows
  const dataQuery = db.prepare(`
    SELECT transactionId, date, customerId, customerName,
           phoneNumber, gender, age, customerRegion,
           productCategory, quantity, totalAmount, finalAmount,
           productId, employeeName
    FROM sales
    ${whereSQL}
    ${sortSQL}
    LIMIT ? OFFSET ?
  `);

  const data = dataQuery.all(...params, limit, offset);

  return {
    data,
    meta: {
      total,
      totalPages,
      page,
      pageSize: limit,
    },
  };
}

module.exports = {
  initSalesService,
  getSales,
};
