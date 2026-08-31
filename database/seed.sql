-- seed.sql
-- Demo data so the app has something to show immediately.
-- Run automatically by: backend/scripts/initDb.js

-- Demo users (matches the 4 demo logins from the SIH prompt)
INSERT INTO users (id, name, role, subtitle, location, phone) VALUES
  (1, 'Ramesh Kumar', 'farmer', 'Individual Farmer', 'Kamrup Rural, Assam', '9000000001'),
  (2, 'Brahmaputra Farmers FPO', 'farmer', 'Farmer Producer Organisation', 'Nagaon, Assam', '9000000002'),
  (3, 'Naba Deka', 'farmer', 'Individual Farmer', 'Barpeta, Assam', '9000000003'),
  (4, 'Darrang Citrus Cooperative', 'farmer', 'FPO', 'Darrang, Assam', '9000000004'),
  (5, 'FreshMart Restaurant', 'buyer', 'Bulk Buyer', 'Guwahati, Assam', '9000000005'),
  (6, 'Kissan Connect Admin', 'admin', 'Platform Administrator', 'Guwahati, Assam', '9000000006');

-- Demo produce listings
-- mandi_price = typical local market/mandi rate; our listed "price" runs ~20% below it
INSERT INTO produce (farmer_id, name, category, quantity, unit, price, mandi_price, location, harvest_date, quality_grade, demand_level, image_url) VALUES
  (1, 'Farm Fresh Tomato', 'Vegetables', 500, 'kg', 28, 35,    'Kamrup Rural', '2026-08-20', 'Grade A', 'High',   '/assets/produce/tomato.jpg'),
  (2, 'Jyoti Mountain Potato', 'Vegetables', 1800, 'kg', 24, 30, 'Nagaon',       '2026-08-15', 'Grade A', 'Medium', '/assets/produce/potato.jpg'),
  (3, 'Nashik Red Onion', 'Vegetables', 850, 'kg', 30, 37.5,  'Barpeta',           '2026-08-10', 'Grade A', 'High',   '/assets/produce/onion.jpg'),
  (4, 'Assam Kaji Nemu (Lemon)', 'Fruits', 620, 'kg', 45, 56.25, 'Darrang',        '2026-08-18', 'Grade A', 'Medium', '/assets/produce/lemon.jpg'),
  (2, 'Yellow Mustard Seeds', 'Oilseeds', 1200, 'kg', 72, 90,  'Morigaon',       '2026-07-30', 'Grade A', 'Medium', '/assets/produce/mustard.jpg'),
  (1, 'Aromatic Joha Rice', 'Grains', 2400, 'kg', 48, 60,      'Jorhat',             '2026-08-01', 'Grade A', 'Medium', '/assets/produce/rice.jpg');

-- One demo order already in the system (helps the buyer/tracking screens show something on first load)
INSERT INTO orders (id, buyer_id, status, total_price, is_bulk, created_at) VALUES
  (1, 5, 'In Transit', 8400, 1, datetime('now', '-2 days'));

INSERT INTO order_items (order_id, produce_id, quantity, price) VALUES
  (1, 1, 300, 28);
