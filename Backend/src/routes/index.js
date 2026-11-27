const express = require('express');
const router = express.Router();

router.use('/chat',      require('./chatRoutes'));
router.use('/image',     require('./imageRoutes'));
router.use('/animation', require('./animationRoutes'));
router.use('/story',     require('./storyRoutes'));
router.use('/ad',        require('./adRoutes'));
router.use('/transform', require('./transformRoutes'));
router.use('/youtube',   require('./youtubeRoutes'));
router.use('/auth',      require('./authRoutes'));
router.use('/admin',     require('./adminRoutes'));
router.use('/ai',        require('./aiRoutes'));
router.use('/settings',  require('./settingsRoutes'));

// Keep old routes for backward compatibility during migration
// These will be deprecated in Phase 5
router.use('/generate-image',     require('./imageRoutes'));
router.use('/generate-animation', require('./animationRoutes'));
router.use('/cartoon-story',      require('./storyRoutes'));
router.use('/generate-ad',        require('./adRoutes'));
router.use('/transform-photo',    require('./transformRoutes'));

module.exports = router;
