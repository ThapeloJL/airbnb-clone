// Shared rate limits. Adjust TRUST_PROXY in production when behind a reverse proxy.
const { rateLimit } = require('express-rate-limit');

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const makeLimiter = (limit, message) => rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message
  }
});

// General cap for all /api/users routes (including profile polling).
const userLimiter = makeLimiter(
  100,
  'Too many authentication requests. Please try again later.'
);

// Stricter cap for credential endpoints (login, register, refresh).
const credentialLimiter = makeLimiter(
  10,
  'Too many login or registration attempts. Please try again later.'
);

const bookingLimiter = makeLimiter(
  30,
  'Too many booking requests. Please try again later.'
);

const uploadLimiter = makeLimiter(
  20,
  'Too many upload requests. Please try again later.'
);

module.exports = {
  userLimiter,
  credentialLimiter,
  bookingLimiter,
  uploadLimiter
};
