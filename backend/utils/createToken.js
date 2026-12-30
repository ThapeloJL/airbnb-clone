const jwt = require('jsonwebtoken');

const ISSUER = 'airbnb-clone';

// Short-lived access token; role and tokenVersion are re-checked against the DB.
function createToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      tokenVersion: user.tokenVersion || 0
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '15m',
      issuer: ISSUER
    }
  );
}

// Long-lived refresh token delivered only in an HttpOnly cookie.
function createRefreshToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      tokenVersion: user.tokenVersion || 0,
      type: 'refresh'
    },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    {
      expiresIn: '30d',
      issuer: ISSUER
    }
  );
}

module.exports = { createToken, createRefreshToken, ISSUER };
