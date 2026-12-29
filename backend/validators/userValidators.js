// Validation rules for user authentication requests.
const { body } = require('express-validator');

const loginValidators = [
  body('name')
    .isString()
    .withMessage('Name or email must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Name or email is required')
    .bail()
    .custom((value) => value.includes('@')
      ? value.length <= 254
      : value.length <= 100)
    .withMessage('Name or email is too long'),

  // Treat values containing @ as email identifiers; the controller also supports names.
  body('name')
    .if((value) => typeof value === 'string' && value.includes('@'))
    .isEmail()
    .withMessage('Email must be valid')
    .bail()
    .customSanitizer((value) => value.toLowerCase()),

  body('password')
    .isString()
    .withMessage('Password must be a string')
    .bail()
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters long')
];

module.exports = {
  loginValidators
};