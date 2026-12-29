// Validation rules for user authentication requests.
const { body } = require('express-validator');

const loginValidators = [
  body()
    .custom((value) => {
      const identifier = value.name ?? value.username;
      return typeof identifier === 'string' && identifier.trim().length > 0 &&
        identifier.trim().length <= 100;
    })
    .withMessage('Name is required')
    .bail(),

  body('name')
    .optional()
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .bail()
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),

  body('username')
    .optional()
    .isString()
    .withMessage('Username must be a string')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Username is required')
    .bail()
    .isLength({ max: 100 })
    .withMessage('Username cannot exceed 100 characters'),

  body('password')
    .isString()
    .withMessage('Password must be a string')
    .bail()
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isLength({ max: 128 })
    .withMessage('Password cannot exceed 128 characters')
];

module.exports = {
  loginValidators
};