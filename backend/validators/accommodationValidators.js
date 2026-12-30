// Validation rules for accommodation input and search filters.
const { body, query } = require('express-validator');

const ACCOMMODATION_TYPES = [
  'Entire apartment',
  'Entire house',
  'Private room',
  'Shared room',
  'Hotel room'
];

const EDITABLE_FIELDS = [
  'title',
  'location',
  'description',
  'type',
  'bedrooms',
  'bathrooms',
  'guests',
  'price',
  'amenities',
  'images',
  'discount',
  'cleaningFee',
  'serviceFee',
  'enhancedCleaning',
  'selfCheckIn'
];

const FORBIDDEN_FIELDS = [
  'host',
  'host_id',
  '_id',
  'rating',
  'reviews',
  'specificRatings',
  'createdAt',
  'updatedAt'
];

const UNSUPPORTED_FIELDS = ['weeklyDiscount', 'occupancyTaxes'];
const REGEX_METACHARACTERS = /[.*+?^${}()|[\]\\]/;

const makeTextRule = (field, label, maxLength, update = false) => {
  let rule = body(field);
  if (update) {
    rule = rule.optional();
  }

  return rule
    .isString()
    .withMessage(`${label} must be a string`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${label} is required`)
    .bail()
    .isLength({ max: maxLength })
    .withMessage(`${label} cannot exceed ${maxLength} characters`);
};

const makeNumberRule = (field, message, isValid, update = false, optional = false) => {
  let rule = body(field);
  if (update || optional) {
    rule = rule.optional();
  }

  return rule
    .custom((value) => typeof value === 'number' && Number.isFinite(value) && isValid(value))
    .withMessage(message);
};

const makeArrayRule = (field, options, itemValidator, update = false, optional = false) => {
  let rule = body(field);
  if (update || optional) {
    rule = rule.optional();
  }

  return rule
    .isArray({ min: options.min, max: options.max })
    .withMessage(options.message)
    .bail()
    .customSanitizer((items) => items.map(
      (item) => typeof item === 'string' ? item.trim() : item
    ))
    .custom((items) => items.every(itemValidator))
    .withMessage(options.itemMessage);
};

let allowedImageOrigin = null;
if (process.env.IMAGE_CDN_ORIGIN) {
  let parsed;
  try {
    parsed = new URL(process.env.IMAGE_CDN_ORIGIN);
  } catch {
    throw new Error('IMAGE_CDN_ORIGIN must be a valid https:// URL');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('IMAGE_CDN_ORIGIN must use https://');
  }
  allowedImageOrigin = parsed.origin;
}

const isImageReference = (value) => {
  if (typeof value !== 'string') {
    return false;
  }

  if (/^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value)) {
    return true;
  }

  if (!allowedImageOrigin) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === allowedImageOrigin;
  } catch {
    return false;
  }
};

const hasAtMostTwoDecimals = (value) =>
  Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

const commonAccommodationRules = (update = false) => [
  makeTextRule('title', 'Title', 150, update),
  makeTextRule('location', 'Location', 200, update),
  makeTextRule('description', 'Description', 5000, update),
  (() => {
    let rule = body('type');
    if (update) {
      rule = rule.optional();
    }

    return rule
      .isString()
      .withMessage('Accommodation type must be a string')
      .bail()
      .isIn(ACCOMMODATION_TYPES)
      .withMessage('Invalid accommodation type');
  })(),
  makeNumberRule('bedrooms', 'Bedrooms must be an integer from 0 to 50', (value) => (
    Number.isInteger(value) && value >= 0 && value <= 50
  ), update),
  makeNumberRule('bathrooms', 'Bathrooms must be an integer from 0 to 50', (value) => (
    Number.isInteger(value) && value >= 0 && value <= 50
  ), update),
  makeNumberRule('guests', 'Guests must be an integer from 1 to 1000', (value) => (
    Number.isInteger(value) && value >= 1 && value <= 1000
  ), update),
  makeNumberRule('price', 'Price must be between 1 and 1,000,000', (value) => (
    value > 0 && value <= 1_000_000 && hasAtMostTwoDecimals(value)
  ), update),
  makeArrayRule('amenities', {
    max: 50,
    message: 'Amenities must be an array of at most 50 items',
    itemMessage: 'Each amenity must be a non-empty string of at most 100 characters'
  }, (item) => typeof item === 'string' && item.length > 0 && item.length <= 100, update, true),
  makeArrayRule('images', {
    min: 1,
    max: 8,
    message: 'Images must contain between 1 and 8 items',
    itemMessage: 'Each image must be a URL or a valid upload path'
  }, isImageReference, update),
  makeNumberRule('discount', 'Discount must be a number from 0 to 100', (value) => (
    value >= 0 && value <= 100
  ), update, true),
  makeNumberRule('cleaningFee', 'Cleaning fee must be between 0 and 1,000,000', (value) => (
    value >= 0 && value <= 1_000_000 && hasAtMostTwoDecimals(value)
  ), update, true),
  makeNumberRule('serviceFee', 'Service fee must be between 0 and 1,000,000', (value) => (
    value >= 0 && value <= 1_000_000 && hasAtMostTwoDecimals(value)
  ), update, true),
  ...['enhancedCleaning', 'selfCheckIn'].map((field) => {
    return body(field)
      .optional()
      .custom((value) => typeof value === 'boolean')
      .withMessage(`${field} must be a boolean`);
  })
];

const clientControlledFieldRules = () => [
  ...FORBIDDEN_FIELDS.map((field) => body(field)
    .not()
    .exists()
    .withMessage(`${field} cannot be set by the client`)),
  ...UNSUPPORTED_FIELDS.map((field) => body(field)
    .not()
    .exists()
    .withMessage(`${field} is not supported by the accommodation model`))
];

const createAccommodationValidators = [
  ...commonAccommodationRules(),
  ...clientControlledFieldRules()
];

const updateAccommodationValidators = [
  body().custom((value) => Object.keys(value).some((field) => EDITABLE_FIELDS.includes(field)))
    .withMessage('At least one editable accommodation field is required'),
  ...commonAccommodationRules(true),
  ...clientControlledFieldRules()
];

const listQueryValidators = [
  query('page')
    .optional()
    .isString()
    .withMessage('Page must be an integer')
    .bail()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Page must be between 1 and 10000'),
  query('limit')
    .optional()
    .isString()
    .withMessage('Limit must be an integer')
    .bail()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

const accommodationListQueryValidators = [
  ...listQueryValidators,
  query('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
    .bail()
    .custom((value) => value.length > 0 && value.length <= 100 && value.trim() === value)
    .withMessage('Location must be trimmed and between 1 and 100 characters'),
  // The controller builds a RegExp directly, so reject regex syntax rather than mutate req.query.
  query('location')
    .optional()
    .isString()
    .withMessage('Location must be a string')
    .bail()
    .custom((value) => !REGEX_METACHARACTERS.test(value))
    .withMessage('Location cannot contain regular expression characters'),
  query('guests')
    .optional()
    .isString()
    .withMessage('Guests must be an integer')
    .bail()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Guests must be between 1 and 1000'),
  query('checkIn')
    .custom((value, { req }) => (
      (value === undefined && req.query.checkOut === undefined) ||
      (value !== undefined && req.query.checkOut !== undefined)
    ))
    .withMessage('Provide both checkIn and checkOut'),
  query('checkIn')
    .if((value) => value !== undefined)
    .isString()
    .withMessage('Check-in must be a valid ISO date')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Check-in must be a valid ISO date'),
  query('checkOut')
    .if((value) => value !== undefined)
    .isString()
    .withMessage('Check-out must be a valid ISO date')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Check-out must be a valid ISO date')
    .bail()
    .custom((value, { req }) => {
      const checkIn = req.query.checkIn;
      if (typeof checkIn !== 'string' || Number.isNaN(Date.parse(checkIn)) || Number.isNaN(Date.parse(value))) {
        return true;
      }
      const nights = (Date.parse(value) - Date.parse(checkIn)) / (24 * 60 * 60 * 1000);
      return nights > 0 && nights <= 365;
    })
    .withMessage('Check-out must be after check-in and the range cannot exceed 365 nights')
];

const availabilityQueryValidators = [
  query('from')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('from must be a valid ISO date'),
  query('to')
    .optional()
    .isISO8601({ strict: true })
    .withMessage('to must be a valid ISO date')
    .bail()
    .custom((value, { req }) => {
      const from = req.query.from || new Date().toISOString().slice(0, 10);
      return Date.parse(value) >= Date.parse(from) &&
        (Date.parse(value) - Date.parse(from)) <= 365 * 24 * 60 * 60 * 1000;
    })
    .withMessage('to must be on or after from and within 365 nights')
];

const hostAccommodationQueryValidators = listQueryValidators;

module.exports = {
  createAccommodationValidators,
  updateAccommodationValidators,
  accommodationListQueryValidators,
  availabilityQueryValidators,
  hostAccommodationQueryValidators
};