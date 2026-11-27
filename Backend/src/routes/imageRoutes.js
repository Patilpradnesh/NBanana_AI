const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');
const { validateRequest } = require('../middleware/validateRequest');

router.post('/', validateRequest(['prompt']), imageController.generateImage);

module.exports = router;
