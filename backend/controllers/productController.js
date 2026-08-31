// controllers/productController.js
// Handles everything related to "produce" (products listed by farmers).

const db = require("../config/db");
const { asyncHandler } = require("../middleware/errorHandler");

// GET /api/products?category=&location=&search=&farmerId=
const getProducts = asyncHandler(async (req, res) => {
  const { category, location, search, farmerId } = req.query;

  let sql = `
    SELECT p.*, f.name AS farmer_name, f.location AS farmer_location
    FROM produce p
    JOIN users f ON f.id = p.farmer_id
    WHERE 1 = 1
  `;
  const params = [];

  if (category && category !== "all") {
    sql += " AND p.category = ?";
    params.push(category);
  }
  if (location) {
    sql += " AND p.location LIKE ?";
    params.push(`%${location}%`);
  }
  if (search) {
    sql += " AND p.name LIKE ?";
    params.push(`%${search}%`);
  }
  if (farmerId) {
    sql += " AND p.farmer_id = ?";
    params.push(farmerId);
  }

  sql += " ORDER BY p.created_at DESC";

  const rows = db.prepare(sql).all(...params);
  res.json({ success: true, data: rows });
});

// GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const row = db
    .prepare(
      `SELECT p.*, f.name AS farmer_name, f.location AS farmer_location
       FROM produce p JOIN users f ON f.id = p.farmer_id
       WHERE p.id = ?`
    )
    .get(req.params.id);

  if (!row) {
    return res.status(404).json({ success: false, message: "Produce not found." });
  }
  res.json({ success: true, data: row });
});

// POST /api/products  -> Farmer adds new produce
const createProduct = asyncHandler(async (req, res) => {
  const {
    farmer_id,
    name,
    category,
    quantity,
    unit,
    price,
    mandi_price,
    location,
    harvest_date,
    quality_grade,
    demand_level,
    image_url,
  } = req.body;

  // If a photo file was uploaded (multipart/form-data via the "image" field),
  // it takes priority over any image_url passed directly.
  const uploadedImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  if (!farmer_id || !name || !category || !quantity || !price) {
    return res.status(400).json({
      success: false,
      message: "farmer_id, name, category, quantity and price are required.",
    });
  }

  const stmt = db.prepare(`
    INSERT INTO produce
      (farmer_id, name, category, quantity, unit, price, mandi_price, location, harvest_date, quality_grade, demand_level, image_url, status, created_at)
    VALUES
      (@farmer_id, @name, @category, @quantity, @unit, @price, @mandi_price, @location, @harvest_date, @quality_grade, @demand_level, @image_url, 'Active', datetime('now'))
  `);

  const info = stmt.run({
    farmer_id,
    name,
    category,
    quantity,
    unit: unit || "kg",
    price,
    // If the farmer doesn't supply a mandi (market) rate, assume our price is ~20% below it
    mandi_price: mandi_price || Math.round((price / 0.8) * 100) / 100,
    location: location || "",
    harvest_date: harvest_date || null,
    quality_grade: quality_grade || "Grade A",
    demand_level: demand_level || "Medium",
    image_url: uploadedImageUrl || image_url || "",
  });

  const newProduct = db.prepare("SELECT * FROM produce WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ success: true, data: newProduct });
});

// PATCH /api/products/:id/image  -> Farmer attaches/replaces a photo on an existing listing
const updateProductImage = asyncHandler(async (req, res) => {
  const existing = db.prepare("SELECT * FROM produce WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: "Produce not found." });
  }
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No image file was uploaded." });
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  db.prepare("UPDATE produce SET image_url = ? WHERE id = ?").run(imageUrl, req.params.id);

  const updated = db.prepare("SELECT * FROM produce WHERE id = ?").get(req.params.id);
  res.json({ success: true, data: updated });
});

module.exports = { getProducts, getProductById, createProduct, updateProductImage };
