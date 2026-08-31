// middleware/errorHandler.js
// A single place that catches errors thrown anywhere in the app
// and sends back a clean JSON error response instead of crashing.

function errorHandler(err, req, res, next) {
  console.error("ERROR:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Something went wrong on the server.",
  });
}

// Wrap async route handlers so we don't need try/catch everywhere.
// Usage: router.get('/', asyncHandler(async (req, res) => { ... }))
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { errorHandler, asyncHandler };
