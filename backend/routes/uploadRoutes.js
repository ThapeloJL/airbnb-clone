const express = require('express');
const { uploadImages } = require('../controllers/uploadController');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.post(
  '/',
  auth,
  authorize('host', 'admin',),
  uploadLimiter,
  upload,
  uploadImages
);

module.exports = router;
