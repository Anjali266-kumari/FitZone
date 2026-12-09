export function createRateLimiter({ windowMs, max, message }) {
  const ipHits = new Map();

  return function rateLimiter(req, res, next) {
    const now = Date.now();

    if (ipHits.size > 500) {
      for (const [ip, record] of ipHits.entries()) {
        if (now > record.resetAt) ipHits.delete(ip);
      }
    }

    const key = req.ip || 'unknown';
    const entry = ipHits.get(key);

    if (!entry || now > entry.resetAt) {
      ipHits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message: message || 'Too many requests. Please try again later.',
      });
    }

    entry.count += 1;
    return next();
  };
}
