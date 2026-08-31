// controllers/authController.js
// Very simple MOCK authentication for the hackathon prototype.
// A real system would check a hashed password / JWT / OTP etc.

const DEMO_USERS = require("../utils/demoUsers");

function listDemoUsers(req, res) {
  res.json({ success: true, data: DEMO_USERS });
}

function login(req, res) {
  const { userId } = req.body;
  const user = DEMO_USERS.find((u) => u.id === Number(userId));

  if (!user) {
    return res.status(404).json({ success: false, message: "Demo user not found." });
  }

  // In a real app this would be a signed JWT. Here we just send the user object.
  res.json({ success: true, data: user });
}

module.exports = { listDemoUsers, login };
