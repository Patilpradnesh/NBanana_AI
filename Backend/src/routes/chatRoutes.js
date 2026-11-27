const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { validateRequest } = require('../middleware/validateRequest');
const { authenticate } = require('../middleware/authenticate');

router.post('/', authenticate, validateRequest(['message']), chatController.chat);

module.exports = router;
