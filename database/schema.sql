-- schema.sql
-- Kissan Connect database schema (SQLite).
-- Run automatically by: backend/scripts/initDb.js

-- Users covers Farmers, FPOs (treated as role='farmer'), Buyers and Admins.
-- Keeping ONE users table (instead of separate Farmer/Buyer tables) keeps
-- the schema simple and easy to explain to judges/mentors.
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin')),
  subtitle      TEXT,               -- e.g. "Individual Farmer" / "FPO" / "Bulk Buyer"
  location      TEXT,
  phone         TEXT,
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Produce listed by a farmer/FPO
CREATE TABLE IF NOT EXISTS produce (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  farmer_id       INTEGER NOT NULL,
  name            TEXT NOT NULL,
  category        TEXT NOT NULL,     -- Vegetables / Fruits / Grains / Spices / Oilseeds
  quantity        REAL NOT NULL,     -- available quantity
  unit            TEXT DEFAULT 'kg',
  price           REAL NOT NULL,     -- price per unit
  mandi_price     REAL,              -- typical local mandi (market) price per unit, for comparison
  location        TEXT,
  harvest_date    TEXT,
  quality_grade   TEXT DEFAULT 'Grade A',
  demand_level    TEXT DEFAULT 'Medium',   -- Low / Medium / High (demo AI label)
  image_url       TEXT,
  status          TEXT DEFAULT 'Active',
  created_at      TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- One buyer order (can contain multiple produce items = "bulk order")
CREATE TABLE IF NOT EXISTS orders (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  buyer_id      INTEGER NOT NULL,
  status        TEXT NOT NULL DEFAULT 'Order Placed',
  total_price   REAL NOT NULL DEFAULT 0,
  is_bulk       INTEGER DEFAULT 0,    -- 0 = normal order, 1 = bulk requirement
  created_at    TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Line items inside an order
CREATE TABLE IF NOT EXISTS order_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id      INTEGER NOT NULL,
  produce_id    INTEGER NOT NULL,
  quantity      REAL NOT NULL,
  price         REAL NOT NULL,        -- price per unit at the time of order
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (produce_id) REFERENCES produce(id) ON DELETE CASCADE
);

-- Payments per order. Cash on Delivery is recorded directly; UPI/Card
-- payments go through Razorpay and store the gateway's order/payment/
-- signature references so a payment can be verified and audited.
CREATE TABLE IF NOT EXISTS payments (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id              INTEGER NOT NULL,
  amount                REAL NOT NULL,
  method                TEXT,                     -- UPI / Card / Cash on Delivery
  status                TEXT DEFAULT 'Pending',    -- Pending / Paid / Failed
  razorpay_order_id     TEXT,
  razorpay_payment_id   TEXT,
  razorpay_signature    TEXT,
  paid_at               TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
