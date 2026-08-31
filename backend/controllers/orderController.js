// controllers/orderController.js
// Handles buyer orders (both single-item and bulk orders) and
// the "supply aggregation" logic (matching a big order across
// several farmers/FPOs).

const crypto = require("crypto");
const db = require("../config/db");
const { asyncHandler } = require("../middleware/errorHandler");
const { razorpay, KEY_ID, KEY_SECRET } = require("../config/razorpay");

const getPaymentByOrder = db.prepare("SELECT * FROM payments WHERE order_id = ?");

// GET /api/orders?buyerId=&farmerId=
const getOrders = asyncHandler(async (req, res) => {
  const { buyerId, farmerId } = req.query;

  let sql = `SELECT o.*, b.name AS buyer_name FROM orders o JOIN users b ON b.id = o.buyer_id WHERE 1=1`;
  const params = [];

  if (buyerId) {
    sql += " AND o.buyer_id = ?";
    params.push(buyerId);
  }
  if (farmerId) {
    sql += ` AND o.id IN (
      SELECT oi.order_id FROM order_items oi
      JOIN produce p ON p.id = oi.produce_id
      WHERE p.farmer_id = ?
    )`;
    params.push(farmerId);
  }

  sql += " ORDER BY o.created_at DESC";
  const orders = db.prepare(sql).all(...params);

  // attach items to each order
  const itemStmt = db.prepare(`
    SELECT oi.*, p.name AS produce_name, p.farmer_id, f.name AS farmer_name
    FROM order_items oi
    JOIN produce p ON p.id = oi.produce_id
    JOIN users f ON f.id = p.farmer_id
    WHERE oi.order_id = ?
  `);
  orders.forEach((o) => {
    o.items = itemStmt.all(o.id);
    o.payment = getPaymentByOrder.get(o.id) || null;
  });

  res.json({ success: true, data: orders });
});

// GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = db
    .prepare(`SELECT o.*, b.name AS buyer_name FROM orders o JOIN users b ON b.id = o.buyer_id WHERE o.id = ?`)
    .get(req.params.id);

  if (!order) return res.status(404).json({ success: false, message: "Order not found." });

  order.items = db
    .prepare(
      `SELECT oi.*, p.name AS produce_name, p.farmer_id, f.name AS farmer_name
       FROM order_items oi
       JOIN produce p ON p.id = oi.produce_id
       JOIN users f ON f.id = p.farmer_id
       WHERE oi.order_id = ?`
    )
    .all(order.id);
  order.payment = getPaymentByOrder.get(order.id) || null;

  res.json({ success: true, data: order });
});

// POST /api/orders
// body: { buyer_id, is_bulk, items: [{ produce_id, quantity }] }
const createOrder = asyncHandler(async (req, res) => {
  const { buyer_id, is_bulk, items } = req.body;

  if (!buyer_id || !items || !items.length) {
    return res.status(400).json({ success: false, message: "buyer_id and items[] are required." });
  }

  const getProduce = db.prepare("SELECT * FROM produce WHERE id = ?");
  let total = 0;
  const resolvedItems = [];

  for (const item of items) {
    const produce = getProduce.get(item.produce_id);
    if (!produce) continue;
    const qty = Number(item.quantity);
    total += qty * produce.price;
    resolvedItems.push({ produce_id: produce.id, quantity: qty, price: produce.price });
  }

  if (!resolvedItems.length) {
    return res.status(400).json({ success: false, message: "No valid produce items found." });
  }

  const insertOrder = db.prepare(`
    INSERT INTO orders (buyer_id, status, total_price, is_bulk, created_at)
    VALUES (?, 'Order Placed', ?, ?, datetime('now'))
  `);
  const orderInfo = insertOrder.run(buyer_id, total, is_bulk ? 1 : 0);
  const orderId = orderInfo.lastInsertRowid;

  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, produce_id, quantity, price)
    VALUES (?, ?, ?, ?)
  `);
  resolvedItems.forEach((it) => insertItem.run(orderId, it.produce_id, it.quantity, it.price));

  // Reduce available quantity (very simple stock update for the demo)
  const updateStock = db.prepare("UPDATE produce SET quantity = MAX(quantity - ?, 0) WHERE id = ?");
  resolvedItems.forEach((it) => updateStock.run(it.quantity, it.produce_id));

  const created = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
  created.items = resolvedItems;

  res.status(201).json({ success: true, data: created });
});

// PATCH /api/orders/:id/status
const ORDER_STAGES = [
  "Order Placed",
  "Confirmed",
  "Produce Aggregated",
  "Pickup Scheduled",
  "In Transit",
  "Delivered",
];

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STAGES.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status value." });
  }
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  res.json({ success: true, data: order });
});

// GET /api/orders/:id/aggregate
// Simulates "supply aggregation": splitting a bulk requirement across
// multiple nearby farmers/FPOs. Deterministic demo logic (no real ML).
const aggregateSupply = asyncHandler(async (req, res) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: "Order not found." });

  const items = db
    .prepare(
      `SELECT oi.*, p.name AS produce_name FROM order_items oi
       JOIN produce p ON p.id = oi.produce_id WHERE oi.order_id = ?`
    )
    .all(order.id);

  const suppliers = db.prepare("SELECT id, name FROM users WHERE role = 'farmer'").all();

  const breakdown = items.map((item) => {
    let remaining = item.quantity;
    const sources = [];
    suppliers.forEach((s, idx) => {
      if (remaining <= 0) return;
      // deterministic demo split: 40% / 35% / 25% pattern across available farmers
      const ratios = [0.4, 0.35, 0.25];
      const portion = idx < ratios.length ? Math.round(item.quantity * ratios[idx]) : remaining;
      const qty = Math.min(portion, remaining);
      if (qty > 0) {
        sources.push({ farmer_name: s.name, quantity: qty });
        remaining -= qty;
      }
    });
    const matched = item.quantity - remaining;
    return {
      produce_name: item.produce_name,
      required: item.quantity,
      matched,
      fulfillment: Math.round((matched / item.quantity) * 100),
      sources,
    };
  });

  res.json({ success: true, data: breakdown, note: "Demo aggregation logic (deterministic mock data)." });
});

// Helper: mark an order Paid + Confirmed given a (possibly pre-existing) payment row.
function markOrderPaid(orderId, extraPaymentFields = {}) {
  const existingPayment = db.prepare("SELECT * FROM payments WHERE order_id = ?").get(orderId);
  const { method, razorpay_order_id, razorpay_payment_id, razorpay_signature } = extraPaymentFields;

  if (existingPayment) {
    db.prepare(
      `UPDATE payments
       SET status = 'Paid', paid_at = datetime('now'),
           method = COALESCE(?, method),
           razorpay_order_id = COALESCE(?, razorpay_order_id),
           razorpay_payment_id = COALESCE(?, razorpay_payment_id),
           razorpay_signature = COALESCE(?, razorpay_signature)
       WHERE id = ?`
    ).run(method || null, razorpay_order_id || null, razorpay_payment_id || null, razorpay_signature || null, existingPayment.id);
  } else {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
    db.prepare(
      `INSERT INTO payments (order_id, amount, method, status, razorpay_order_id, razorpay_payment_id, razorpay_signature, paid_at)
       VALUES (?, ?, ?, 'Paid', ?, ?, ?, datetime('now'))`
    ).run(orderId, order.total_price, method || null, razorpay_order_id || null, razorpay_payment_id || null, razorpay_signature || null);
  }

  db.prepare("UPDATE orders SET status = 'Confirmed' WHERE id = ? AND status = 'Order Placed'").run(orderId);

  return {
    order: db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId),
    payment: db.prepare("SELECT * FROM payments WHERE order_id = ?").get(orderId),
  };
}

// POST /api/orders/:id/pay
// Cash on Delivery only: no gateway involved, the buyer pays the courier
// in person on delivery, so we just record the order as Confirmed right away.
// For UPI/Card, use createRazorpayOrder + verifyRazorpayPayment below instead.
const payOrder = asyncHandler(async (req, res) => {
  const { method } = req.body;
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found." });
  }

  const existingPayment = db.prepare("SELECT * FROM payments WHERE order_id = ?").get(order.id);
  if (existingPayment && existingPayment.status === "Paid") {
    return res.json({ success: true, data: { order, payment: existingPayment } });
  }

  const { order: updatedOrder, payment } = markOrderPaid(order.id, { method: method || "Cash on Delivery" });

  res.json({
    success: true,
    data: { order: updatedOrder, payment },
    note: "Cash on Delivery — pay the delivery agent when your order arrives.",
  });
});

// POST /api/orders/:id/razorpay-order
// Creates a Razorpay Order for the given Kissan Connect order and returns
// what the frontend needs to open Razorpay's Checkout widget.
const createRazorpayOrder = asyncHandler(async (req, res) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found." });
  }
  if (!KEY_ID || !KEY_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Razorpay is not configured on the server. Set RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in backend/.env.",
    });
  }

  const existingPayment = db.prepare("SELECT * FROM payments WHERE order_id = ?").get(order.id);
  if (existingPayment && existingPayment.status === "Paid") {
    return res.status(400).json({ success: false, message: "This order has already been paid for." });
  }

  // Razorpay expects the amount in the smallest currency unit (paise for INR).
  const amountInPaise = Math.round(order.total_price * 100);

  const razorpayOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: `kc_order_${order.id}`,
    notes: { kissan_connect_order_id: String(order.id) },
  });

  if (existingPayment) {
    db.prepare("UPDATE payments SET amount = ?, razorpay_order_id = ?, status = 'Pending' WHERE id = ?").run(
      order.total_price,
      razorpayOrder.id,
      existingPayment.id
    );
  } else {
    db.prepare(
      `INSERT INTO payments (order_id, amount, status, razorpay_order_id) VALUES (?, ?, 'Pending', ?)`
    ).run(order.id, order.total_price, razorpayOrder.id);
  }

  res.json({
    success: true,
    data: {
      key_id: KEY_ID,
      razorpay_order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      order,
    },
  });
});

// POST /api/orders/:id/verify-payment
// Called after Razorpay Checkout succeeds on the frontend. Verifies the
// HMAC-SHA256 signature (proves the payment really came from Razorpay and
// wasn't forged client-side) before marking the order Confirmed/Paid.
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found." });
  }
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, message: "Missing Razorpay payment details." });
  }
  if (!KEY_SECRET) {
    return res.status(500).json({ success: false, message: "Razorpay is not configured on the server." });
  }

  const expectedSignature = crypto
    .createHmac("sha256", KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    db.prepare("UPDATE payments SET status = 'Failed' WHERE order_id = ? AND razorpay_order_id = ?").run(
      order.id,
      razorpay_order_id
    );
    return res.status(400).json({ success: false, message: "Payment verification failed. Signature mismatch." });
  }

  const { order: updatedOrder, payment } = markOrderPaid(order.id, {
    method: "Razorpay",
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  });

  res.json({ success: true, data: { order: updatedOrder, payment } });
});

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  aggregateSupply,
  payOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  ORDER_STAGES,
};
