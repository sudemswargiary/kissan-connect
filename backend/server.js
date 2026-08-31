// server.js
// Entry point of the Kissan Connect backend.
// Run with:  npm run dev   (from inside the backend/ folder)
// Then open: http://localhost:5000

require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");

const { errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const forecastRoutes = require("./routes/forecastRoutes");
const routeRoutes = require("./routes/routeRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- API routes ---
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/forecast", forecastRoutes);
app.use("/api/route", routeRoutes);
app.use("/api/analytics", analyticsRoutes);

// --- Serve uploaded produce photos ---
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Kissan Connect API is running." });
});

// --- Serve the frontend (plain HTML/CSS/JS) so ONE server runs the whole app ---
const frontendPath = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

// Any unknown non-API route falls back to index.html (simple multi-page site,
// so this mostly just helps with the root "/")
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(frontendPath, "index.html"), (err) => {
    if (err) next();
  });
});

// --- Error handler (must be last) ---
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🌱 Kissan Connect server running at http://localhost:${PORT}\n`);
});
