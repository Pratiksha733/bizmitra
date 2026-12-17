// backend/middleware/rateLimiter.js

/**
 * In-memory rate limiter to protect sensitive authentication endpoints against brute-force attacks.
 * @param {number} windowMs - Window timeframe in milliseconds (e.g. 15 minutes = 15 * 60 * 1000)
 * @param {number} maxAttempts - Maximum allowed attempts per IP within the window
 * @param {string} message - Custom rate limit message
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  maxAttempts = 10,
  message = "Too many requests from this IP. Please try again later.",
}) => {
  const ipAttempts = new Map();

  // Periodically clean up expired records to avoid memory leaks
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of ipAttempts.entries()) {
      if (now > data.resetTime) {
        ipAttempts.delete(ip);
      }
    }
  }, windowMs);
  cleanupTimer.unref();

  return (req, res, next) => {
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown_ip";
    const now = Date.now();

    const record = ipAttempts.get(ip);

    if (!record || now > record.resetTime) {
      ipAttempts.set(ip, {
        attempts: 1,
        resetTime: now + windowMs,
      });
      return next();
    }

    if (record.attempts >= maxAttempts) {
      const waitMinutes = Math.ceil((record.resetTime - now) / 60000);
      return res.status(429).json({
        success: false,
        message: `${message} Try again in ${waitMinutes} minute(s).`,
      });
    }

    record.attempts += 1;
    next();
  };
};

export const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxAttempts: 10,
  message: "Too many admin login attempts.",
});

export const adminSetupLimiter = createRateLimiter({
  windowMs: 30 * 60 * 1000, // 30 minutes
  maxAttempts: 5,
  message: "Too many setup attempts.",
});

export const adminRecoveryLimiter = createRateLimiter({
  windowMs: 30 * 60 * 1000,
  maxAttempts: 5,
  message: "Too many admin recovery attempts.",
});
