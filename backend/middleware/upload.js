const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadDir = path.join(__dirname, '../uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif']
};

const createInvalidFileError = (message = 'Only valid JPG, PNG, WebP, and GIF image files are allowed') => {
  const error = new Error(message);
  error.statusCode = 415;
  error.code = 'INVALID_FILE_TYPE';
  return error;
};

const removeFiles = (files) => {
  (files || []).forEach((file) => {
    if (file && file.path) {
      fs.unlink(file.path, () => {});
    }
  });
};

// Inspect real file bytes instead of trusting the client-provided mimetype/extension.
const hasImageSignature = (filePath) => {
  let header;
  try {
    const descriptor = fs.openSync(filePath, 'r');
    try {
      header = Buffer.alloc(12);
      fs.readSync(descriptor, header, 0, 12, 0);
    } finally {
      fs.closeSync(descriptor);
    }
  } catch {
    return false;
  }

  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng = header.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isGif = header.subarray(0, 6).toString('ascii').startsWith('GIF8');
  const isWebp = header.subarray(0, 4).toString('ascii') === 'RIFF' &&
    header.subarray(8, 12).toString('ascii') === 'WEBP';

  return isJpeg || isPng || isGif || isWebp;
};

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
  }
});

const multerUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8
  },
  fileFilter: (_req, file, callback) => {
    const allowedExtensions = ALLOWED_IMAGE_TYPES[file.mimetype];
    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions || !allowedExtensions.includes(extension)) {
      callback(createInvalidFileError('Only JPG, PNG, WebP, and GIF image files are allowed'));
      return;
    }

    callback(null, true);
  }
});

// Wrap multer so files written before an error are removed from disk.
const uploadImagesMiddleware = (req, res, next) => {
  multerUpload.array('images', 8)(req, res, (error) => {
    if (error) {
      removeFiles(req.files);
      return next(error);
    }

    const files = req.files || [];
    const invalid = files.find((file) => !hasImageSignature(file.path));
    if (invalid) {
      removeFiles(files);
      return next(createInvalidFileError('Uploaded file contents do not match a supported image format'));
    }

    return next();
  });
};

module.exports = uploadImagesMiddleware;
module.exports.removeFiles = removeFiles;
module.exports.uploadDir = uploadDir;
