const rateLimit = require('express-rate-limit');

// Strict limit for auth endpoints (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                    // 10 attempts per window
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again in 15 minutes.' }},
  standardHeaders: true,
  legacyHeaders: false
});

// Normal limit for AI endpoints
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,              // 30 requests per minute
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests. Please slow down.' }}
});

// Strict limit for file uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10
});

module.exports = { authLimiter, aiLimiter, uploadLimiter };
