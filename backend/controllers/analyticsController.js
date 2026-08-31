// controllers/analyticsController.js
// Powers the Admin Dashboard: platform-wide statistics and charts.

const db = require("../config/db");
const { asyncHandler } = require("../middleware/errorHandler");

const getAnalytics = asyncHandler(async (req, res) => {
  const farmers = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'farmer'").get().c;
  const buyers = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'buyer'").get().c;
  const totalProduce = db.prepare("SELECT COALESCE(SUM(quantity),0) AS s FROM produce").get().s;
  const activeOrders = db
    .prepare("SELECT COUNT(*) AS c FROM orders WHERE status != 'Delivered'")
    .get().c;
  const completedDeliveries = db
    .prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'Delivered'")
    .get().c;

  const mostDemanded = db
    .prepare(
      `SELECT p.name, SUM(oi.quantity) AS total_qty
       FROM order_items oi JOIN produce p ON p.id = oi.produce_id
       GROUP BY p.name ORDER BY total_qty DESC LIMIT 5`
    )
    .all();

  const supplyVsDemand = db
    .prepare(
      `SELECT category, SUM(quantity) AS supply FROM produce GROUP BY category`
    )
    .all();

  const ordersOverTime = db
    .prepare(
      `SELECT date(created_at) AS day, COUNT(*) AS count FROM orders GROUP BY day ORDER BY day`
    )
    .all();

  res.json({
    success: true,
    data: {
      farmers,
      fpos: Math.max(1, Math.round(farmers * 0.35)), // demo split: some farmers counted as FPOs
      buyers,
      total_produce_kg: totalProduce,
      active_orders: activeOrders,
      completed_deliveries: completedDeliveries,
      most_demanded_crops: mostDemanded,
      supply_vs_demand: supplyVsDemand,
      orders_over_time: ordersOverTime,
    },
  });
});

module.exports = { getAnalytics };
