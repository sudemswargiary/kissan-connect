const express = require("express");
const router = express.Router();
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  aggregateSupply,
  payOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
} = require("../controllers/orderController");

router.get("/", getOrders);
router.get("/:id", getOrderById);
router.post("/", createOrder);
router.patch("/:id/status", updateOrderStatus);
router.get("/:id/aggregate", aggregateSupply);
router.post("/:id/pay", payOrder); // Cash on Delivery
router.post("/:id/razorpay-order", createRazorpayOrder); // Step 1: create Razorpay order
router.post("/:id/verify-payment", verifyRazorpayPayment); // Step 2: verify signature after Checkout

module.exports = router;
