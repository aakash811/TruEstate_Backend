const { getSales } = require("../services/salesService");

async function getSalesHandler(req, res, next) {
  try {
    const result = getSales(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSalesHandler };
