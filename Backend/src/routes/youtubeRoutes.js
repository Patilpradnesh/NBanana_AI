const express = require('express');
const router = express.Router();
const youtubeController = require('../controllers/youtubeController');
const { validateRequest } = require('../middleware/validateRequest');

router.post('/generate-all', validateRequest(['topic']), youtubeController.generateYouTubeContent);
router.post('/script', validateRequest(['topic']), youtubeController.generateScript);
router.post('/titles-descriptions', validateRequest(['topic']), youtubeController.generateTitlesAndDescriptions);
router.post('/seo-tags', validateRequest(['topic']), youtubeController.generateSEOTags);
router.post('/thumbnail-ideas', validateRequest(['topic']), youtubeController.generateThumbnailIdeas);
router.post('/content-ideas', validateRequest(['niche']), youtubeController.searchContentIdeas);

module.exports = router;
