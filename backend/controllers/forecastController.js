// controllers/forecastController.js
// IMPORTANT: There is no real Machine Learning model plugged in yet.
// This controller returns DETERMINISTIC DEMO predictions so the UI
// always has data to show. It is clearly labelled "Demo AI Prediction"
// everywhere in the frontend. A real ML/forecasting model (e.g. a
// small Python service) can later replace only this file - the rest
// of the app does not need to change.

const { asyncHandler } = require("../middleware/errorHandler");

// Simple deterministic "hash" so the same crop+location always gives
// the same demo numbers (instead of random numbers on every refresh).
function seedFromString(str) {
  let seed = 0;
  for (let i = 0; i < str.length; i++) {
    seed = (seed * 31 + str.charCodeAt(i)) % 100000;
  }
  return seed;
}

// GET /api/forecast?crop=Tomato&location=Guwahati&period=30
const getForecast = asyncHandler(async (req, res) => {
  const crop = req.query.crop || "Tomato";
  const location = req.query.location || "Guwahati";
  const period = Number(req.query.period) || 30;

  const seed = seedFromString(`${crop}-${location}-${period}`);
  const baseDemand = 1200 + (seed % 900); // 1200 - 2100 kg
  const confidence = 78 + (seed % 15); // 78% - 92%

  const demandLevel = baseDemand > 1700 ? "HIGH" : baseDemand > 1300 ? "MEDIUM" : "LOW";

  // Build a simple historical + predicted series for the chart (last 6 points historical, next 6 predicted)
  const historical = [];
  const predicted = [];
  const points = 6;
  for (let i = points; i > 0; i--) {
    const wobble = ((seed + i * 37) % 200) - 100;
    historical.push(Math.max(200, Math.round(baseDemand * 0.75 + wobble)));
  }
  for (let i = 1; i <= points; i++) {
    const wobble = ((seed + i * 53) % 220) - 60;
    predicted.push(Math.max(200, Math.round(baseDemand * (0.85 + i * 0.03) + wobble)));
  }

  res.json({
    success: true,
    demo: true, // <-- flag the frontend uses to show "Demo AI Prediction" label
    data: {
      crop,
      location,
      period,
      predicted_demand: baseDemand,
      demand_level: demandLevel,
      confidence,
      historical,
      predicted,
      recommendation:
        demandLevel === "HIGH"
          ? `Demand for ${crop} is expected to increase in ${location}. Consider increasing availability.`
          : demandLevel === "MEDIUM"
          ? `Demand for ${crop} in ${location} looks stable. Maintain current supply levels.`
          : `Demand for ${crop} in ${location} is currently low. Consider diversifying produce.`,
    },
  });
});

module.exports = { getForecast };
