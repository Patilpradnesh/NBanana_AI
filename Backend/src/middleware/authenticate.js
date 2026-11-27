const authService = require('../services/authService');
const userStore = require('../models/userStore');
const { error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

const authenticate = async (req, res, next) => {
  try {
    let token = null;

    // 1. Read token from Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    // 2. Fallback: Read token from cookies
    if (!token && req.cookies) {
      token = req.cookies.nb_token;
    }

    if (!token) {
      return error(res, 'Authentication required. Please sign in.', 401, 'UNAUTHORIZED');
    }

    // 3. Verify token
    const decoded = authService.verifyToken(token);
    
    // 4. Retrieve user
    const user = await userStore.findById(decoded.userId);
    if (!user) {
      return error(res, 'User no longer exists.', 401, 'UNAUTHORIZED');
    }

    // 5. Attach user to request object (excluding passwordHash)
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'user'
    };

    next();
  } catch (err) {
    logger.warn('Authentication failed', { error: err.message });
    return error(res, 'Session expired or invalid. Please sign in again.', 401, 'UNAUTHORIZED');
  }
};

module.exports = { authenticate };
