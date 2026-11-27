const express = require('express');
const router = express.Router();
const adController = require('../controllers/adController');
const { validateRequest } = require('../middleware/validateRequest');

router.post('/', validateRequest(['product']), adController.generateAd);

module.exports = router;
