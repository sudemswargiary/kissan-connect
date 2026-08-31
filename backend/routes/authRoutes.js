const express = require("express");
const router = express.Router();
const { listDemoUsers, login } = require("../controllers/authController");

router.get("/demo-users", listDemoUsers);
router.post("/login", login);

module.exports = router;
