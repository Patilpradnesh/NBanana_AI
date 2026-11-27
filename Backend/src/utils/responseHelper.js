// Standard response format for ALL API responses
// Use these in every controller — never send raw res.json() directly

const success = (res, data, statusCode = 200, meta = {}) => {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      requestId: res.locals.requestId,
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
};

const error = (res, message, statusCode = 500, code = 'INTERNAL_ERROR', meta = {}) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message
    },
    meta: {
      requestId: res.locals.requestId,
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
};

module.exports = { success, error };
