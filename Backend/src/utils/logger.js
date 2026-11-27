// Structured logger — never log API keys or passwords
const isDev = process.env.NODE_ENV !== 'production';

const logger = {
  info: (message, meta = {}) => {
    // Never log sensitive fields
    const safeMeta = sanitize(meta);
    console.log(JSON.stringify({ level: 'info', message, ...safeMeta, timestamp: new Date().toISOString() }));
  },
  error: (message, meta = {}) => {
    const safeMeta = sanitize(meta);
    console.error(JSON.stringify({ level: 'error', message, ...safeMeta, timestamp: new Date().toISOString() }));
  },
  warn: (message, meta = {}) => {
    const safeMeta = sanitize(meta);
    console.warn(JSON.stringify({ level: 'warn', message, ...safeMeta, timestamp: new Date().toISOString() }));
  }
};

// Remove sensitive fields before logging
function sanitize(obj) {
  const SENSITIVE = ['apiKey', 'api_key', 'password', 'token', 'secret', 'authorization', 'key'];
  if (typeof obj !== 'object' || obj === null) return obj;
  const clean = { ...obj };
  SENSITIVE.forEach(field => {
    if (clean[field]) clean[field] = '[REDACTED]';
  });
  return clean;
}

module.exports = logger;
