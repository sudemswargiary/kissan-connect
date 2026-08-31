// controllers/routeController.js
// Simulated logistics / route optimization.
// NOTE: This does NOT call a real routing engine. It returns fixed
// demo coordinates and a deterministic "optimized" distance so the
// SIH demo always behaves the same way. A real backend could later
// swap this file for a call to Google OR-Tools / OSRM / a maps API.

const { asyncHandler } = require("../middleware/errorHandler");

// Demo locations around Guwahati / Assam for the map
const DEMO_STOPS = [
  { name: "FPO A - Nagaon Collection Point", lat: 26.3499, lng: 92.6840, type: "fpo" },
  { name: "FPO B - Morigaon Collection Point", lat: 26.2519, lng: 92.3428, type: "fpo" },
  { name: "Central Collection Center", lat: 26.1445, lng: 91.7362, type: "hub" },
  { name: "FreshMart Restaurant (Buyer)", lat: 26.1584, lng: 91.6602, type: "buyer" },
];

// GET /api/route  -> original (unoptimized) route
const getRoute = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    demo: true,
    data: {
      stops: DEMO_STOPS,
      total_orders: 18,
      vehicles_required: 3,
      original_distance_km: 126,
      optimized_distance_km: null,
      estimated_delivery_hours: 6.5,
      vehicle_utilization_percent: 62,
    },
  });
});

// POST /api/route/optimize -> "optimized" route (simulated)
const optimizeRoute = asyncHandler(async (req, res) => {
  // Simulate a bit of "processing" and a deterministic improvement of ~25-30%
  const original = 126;
  const optimized = 91; // matches the SIH prompt's example numbers
  const reduction = (((original - optimized) / original) * 100).toFixed(1);

  res.json({
    success: true,
    demo: true,
    data: {
      stops: DEMO_STOPS,
      total_orders: 18,
      vehicles_required: 2,
      original_distance_km: original,
      optimized_distance_km: optimized,
      distance_reduction_percent: Number(reduction),
      estimated_delivery_hours: 4.2,
      vehicle_utilization_percent: 88,
    },
    note: "Simulated route optimization (demo values). Replace with OR-Tools / OSRM for a real optimizer.",
  });
});

module.exports = { getRoute, optimizeRoute };
