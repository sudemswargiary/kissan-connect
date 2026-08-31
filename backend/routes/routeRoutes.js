const express = require("express");
const router = express.Router();
const { getRoute, optimizeRoute } = require("../controllers/routeController");

router.get("/", getRoute);
router.post("/optimize", optimizeRoute);

module.exports = router;
