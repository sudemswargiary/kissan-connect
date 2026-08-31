// config/db.js
// Opens a connection to our SQLite database file.
// SQLite stores the whole database as ONE file - database/kissan.db
// This is perfect for a student project / hackathon demo because
// there is no separate database server to install or configure.

const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "..", "..", "database", "kissan.db");

// verbose: console.log lets us see the raw SQL while learning/debugging
const db = new Database(dbPath /*, { verbose: console.log } */);

// Enforce foreign key constraints (off by default in SQLite)
db.pragma("foreign_keys = ON");

// --- Lightweight migration ---
// Adds the Razorpay-related columns to `payments` if this is an older
// database file created before online payments existed, so people don't
// have to delete/reseed their existing demo data.
const paymentColumns = db.prepare("PRAGMA table_info(payments)").all().map((c) => c.name);
const addColumnIfMissing = (name, ddl) => {
  if (!paymentColumns.includes(name)) {
    db.exec(`ALTER TABLE payments ADD COLUMN ${ddl}`);
  }
};
if (paymentColumns.length) {
  addColumnIfMissing("method", "method TEXT");
  addColumnIfMissing("razorpay_order_id", "razorpay_order_id TEXT");
  addColumnIfMissing("razorpay_payment_id", "razorpay_payment_id TEXT");
  addColumnIfMissing("razorpay_signature", "razorpay_signature TEXT");
}

module.exports = db;
