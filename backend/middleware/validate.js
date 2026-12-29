// Shared request validation middleware and reusable MongoDB ID rule.
const { validationResult, param } = require('express-validator');

const handleValidation = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: result.array().map((error) => ({
      field: error.path || 'request',
      message: String(error.msg)
    }))
  });
};

const requireBody = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: [{
        field: 'body',
        message: 'Request body must be a JSON object'
      }]
    });
  }

  return next();
};

const objectIdParam = () => param('id')
  .isMongoId()
  .withMessage('ID must be a valid MongoDB ObjectId');

module.exports = {
  handleValidation,
  requireBody,
  objectIdParam
};
