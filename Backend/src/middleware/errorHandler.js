const logger = require('../utils/logger');
const { error: errorResponse } = require('../utils/responseHelper');

// Global error handler — catches all unhandled errors
// Must be registered LAST in express middleware chain
module.exports = (err, req, res, next) => {
  logger.error('Unhandled error', {
    requestId: res.locals.requestId,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
  
  // Never expose stack traces to users
  return errorResponse(
    res,
    err.message || 'An unexpected error occurred. Please try again.',
    err.statusCode || 500,
    err.code || 'INTERNAL_ERROR'
  );
};
