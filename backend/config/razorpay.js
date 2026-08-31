// config/razorpay.js
// Initializes a single Razorpay SDK instance from environment variables.
// Get test keys from: https://dashboard.razorpay.com/app/keys
//
// Required in backend/.env:
//   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
//   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

const Razorpay = require("razorpay");

const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

if (!KEY_ID || !KEY_SECRET) {
  // Don't crash the whole server on boot (other features should still work
  // for the demo) — just warn loudly and let payment routes fail clearly.
  console.warn(
    "\n⚠️  RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set in backend/.env\n" +
      "   Online payments (UPI/Card) will not work until you add them.\n" +
      "   Get test keys at https://dashboard.razorpay.com/app/keys\n"
  );
}

const razorpay = KEY_ID && KEY_SECRET ? new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET }) : null;

module.exports = { razorpay, KEY_ID, KEY_SECRET };
