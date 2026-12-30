// Converts unexpected and Mongoose errors into the API's safe error envelope.
const mongoose = require('mongoose');
const multer = require('multer');

const errorHandler = (error, req, res, _next) => {
  let status = 500;
  let message = 'Internal server error';
  let errors = [];

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      status = 413;
      message = 'Uploaded file is too large (max 5 MB)';
    } else if (error.code === 'LIMIT_FILE_COUNT') {
      status = 400;
      message = 'Too many files uploaded (max 8)';
    } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      status = 400;
      message = 'Unexpected upload field';
    } else {
      status = 400;
      message = error.message || 'Invalid file upload';
    }

    errors = [{
      field: error.field || 'images',
      message
    }];
  } else if (error && error.code === 'INVALID_FILE_TYPE') {
    status = 415;
    message = error.message;
    errors = [{
      field: 'images',
      message
    }];
  } else if (error instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path || 'request',
      message: item.message
    }));
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Validation failed';
    errors = [{
      field: error.path || 'value',
      message: 'Invalid value'
    }];
  } else if (error && error.code === 11000) {
    status = 409;
    message = 'A record with this value already exists';
    const field = error.keyPattern
      ? Object.keys(error.keyPattern)[0]
      : 'record';
    message = field === 'name'
      ? 'A user with this name already exists'
      : 'A record with this value already exists';
    errors = [{ field, message }];
  } else {
    const requestedStatus = error && (error.statusCode || error.status);
    if (Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus < 500) {
      status = requestedStatus;
      message = requestedStatus === 413
        ? 'Request payload too large'
        : requestedStatus === 415
          ? 'Unsupported media type'
          : 'Invalid request';
    }
  }

  if (status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, error);
  }

  return res.status(status).json({ success: false, message, errors });
};

module.exports = errorHandler;