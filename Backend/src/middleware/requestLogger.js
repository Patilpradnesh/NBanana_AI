const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

module.exports = (req, res, next) => {
  // Attach unique requestId to every request
  const requestId = uuidv4();
  res.locals.requestId = requestId;
  
  const start = Date.now();
  
  logger.info('Incoming request', {
    requestId,
    method: req.method,
    path: req.path,
    ip: req.ip
    // Do NOT log req.body here — may contain API keys
  });
  
  res.on('finish', () => {
    logger.info('Request completed', {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - start
    });
  });
  
  next();
};
