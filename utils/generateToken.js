const jwt = require("jsonwebtoken");

// Generate short-lived access token (15 minutes)
const generateAccessToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role: role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

// Generate long-lived refresh token (7 days)
const generateRefreshToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role: role },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

module.exports = { generateAccessToken, generateRefreshToken };