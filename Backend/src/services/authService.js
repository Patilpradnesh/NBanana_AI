const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');

const JWT_SECRET = config.jwtSecret;
const JWT_EXPIRES_IN = config.jwtExpiresIn;

const authService = {
  /**
   * Hashes a plain text password using bcrypt
   * @param {string} password 
   * @returns {Promise<string>}
   */
  async hashPassword(password) {
    const salt = await bcrypt.genSalt(12);
    return bcrypt.hash(password, salt);
  },

  /**
   * Verifies a plain text password against a hash
   * @param {string} password 
   * @param {string} hash 
   * @returns {Promise<boolean>}
   */
  async verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
  },

  /**
   * Generates a signed JWT for a given userId and role
   * @param {string} userId 
   * @param {string} role 
   * @returns {string}
   */
  generateToken(userId, role = 'user') {
    return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  },

  /**
   * Verifies and decodes a JWT token
   * @param {string} token 
   * @returns {object}
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw new Error('Invalid or expired token');
    }
  }
};

module.exports = authService;
