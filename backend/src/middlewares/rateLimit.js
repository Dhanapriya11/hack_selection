const rateLimit = require('express-rate-limit');

// Stricter limiter for check-in endpoints to reduce abuse.
const checkInLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // max 30 requests per IP per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many check-in attempts from this device. Please wait a moment and try again.'
  }
});

module.exports = { checkInLimiter };

