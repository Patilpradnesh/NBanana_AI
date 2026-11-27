const { error } = require('../utils/responseHelper');

// Validate that required fields are present in req.body
// Usage: validateRequest(['message', 'topic'])
const validateRequest = (requiredFields = []) => {
  return (req, res, next) => {
    const missing = requiredFields.filter(field => {
      const value = req.body[field];
      return value === undefined || value === null || value === '';
    });
    
    if (missing.length > 0) {
      return error(
        res,
        `Missing required fields: ${missing.join(', ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }
    
    next();
  };
};

module.exports = { validateRequest };
