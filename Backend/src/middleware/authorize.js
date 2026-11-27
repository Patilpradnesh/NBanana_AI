const { error } = require('../utils/responseHelper');

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'Authentication required.', 401, 'UNAUTHORIZED');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return error(res, 'Insufficient permissions. Admin access required.', 403, 'FORBIDDEN');
    }

    next();
  };
};

const requireAdmin = requireRole('admin');

const requireSelfOrAdmin = (userIdParam = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return error(res, 'Authentication required.', 401, 'UNAUTHORIZED');
    }

    const targetUserId = req.params[userIdParam] || req.body[userIdParam] || req.query[userIdParam];
    
    if (req.user.role === 'admin') {
      return next();
    }

    if (req.user.id === targetUserId) {
      return next();
    }

    return error(res, 'Access denied. You can only access your own resources.', 403, 'FORBIDDEN');
  };
};

module.exports = { requireRole, requireAdmin, requireSelfOrAdmin };