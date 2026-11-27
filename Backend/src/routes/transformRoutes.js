const express = require('express');
const multer = require('multer');
const router = express.Router();
const transformController = require('../controllers/transformController');

const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

router.post('/', upload.single('image'), transformController.transformPhoto);

module.exports = router;
