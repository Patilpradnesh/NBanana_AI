const express = require('express');
const router = express.Router();
const storyController = require('../controllers/storyController');
const { validateRequest } = require('../middleware/validateRequest');

router.post('/', validateRequest(['storyText']), storyController.generateStory);

module.exports = router;
