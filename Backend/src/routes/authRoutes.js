const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authenticate');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, authController.register);
router.post('/login',    authLimiter, authController.login);
router.post('/logout',               authController.logout);
router.get('/me',        authenticate, authController.getMe);
router.put('/profile',   authenticate, authController.updateProfile);

module.exports = router;
