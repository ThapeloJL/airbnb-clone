const express = require('express');
const { uploadImages } = require('../controllers/uploadController');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post(
  '/',
  auth,
  authorize('host', 'admin'),
  upload.array('images', 8),
  uploadImages
);

module.exports = router;
