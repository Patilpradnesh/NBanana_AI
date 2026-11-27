const express = require('express');
const router = express.Router();
const animationController = require('../controllers/animationController');
const { validateRequest } = require('../middleware/validateRequest');

router.post('/', validateRequest(['prompt']), animationController.generateAnimation);

module.exports = router;
