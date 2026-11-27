// ============================================================
// youtubeRoutes.js
// Add to: Backend/routes/youtubeRoutes.js
// Then in Backend/index.js add:
//   const youtubeRoutes = require('./routes/youtubeRoutes');
//   app.use('/api/youtube', youtubeRoutes);
// ============================================================

const express = require('express');
const router = express.Router();
const yt = require('../controllers/youtubeController');

// Full content package (titles + desc + tags + script + thumbnails)
router.post('/generate-all',        yt.generateYouTubeContent);

// Individual features
router.post('/script',              yt.generateScript);
router.post('/titles-descriptions', yt.generateTitlesAndDescriptions);
router.post('/seo-tags',            yt.generateSEOTags);
router.post('/thumbnail-ideas',     yt.generateThumbnailIdeas);
router.post('/content-ideas',       yt.searchContentIdeas);

module.exports = router;
