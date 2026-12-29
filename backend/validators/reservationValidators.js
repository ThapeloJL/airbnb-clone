// Validation rules for reservation create and update requests.
const { body } = require('express-validator');

const RESERVATION_STATUSES = [
  'pending',
  'confirmed',
  'cancelled',
  'completed'
];

const calendarDate = (value) => value.slice(0, 10);

// Use the server's local calendar date rather than comparing timezone offsets.
const todayCalendarDate = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
};

const nightsBetweenCalendarDates = (checkIn, checkOut) => {
  const start = calendarDate(checkIn).split('-').map(Number);
  const end = calendarDate(checkOut).split('-').map(Number);
  const startTime = Date.UTC(start[0], start[1] - 1, start[2]);
  const endTime = Date.UTC(end[0], end[1] - 1, end[2]);
  return (endTime - startTime) / (24 * 60 * 60 * 1000);
};

const checkInRule = (optional = false) => {
  let rule = body('checkIn');
  if (optional) {
    rule = rule.optional();
  }

  return rule
    .isString()
    .withMessage('Check-in must be a valid ISO date')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Check-in must be a valid ISO date')
    .bail()
    .custom((value) => calendarDate(value) >= todayCalendarDate())
    .withMessage('Check-in date cannot be in the past');
};

const checkOutRule = (optional = false) => {
  let rule = body('checkOut');
  if (optional) {
    rule = rule.optional();
  }

  return rule
    .isString()
    .withMessage('Check-out must be a valid ISO date')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Check-out must be a valid ISO date')
    .bail()
    .custom((value, { req }) => {
      const checkIn = req.body.checkIn;
      if (typeof checkIn !== 'string' || Number.isNaN(Date.parse(checkIn)) || Number.isNaN(Date.parse(value))) {
        return true;
      }

      const nights = nightsBetweenCalendarDates(checkIn, value);
      return nights > 0 && nights <= 365;
    })
    .withMessage('Check-out must be after check-in and the stay cannot exceed 365 nights');
};

const accommodationIdRule = () => body('accommodation')
  .isString()
  .withMessage('Accommodation ID must be a string')
  .bail()
  .isMongoId()
  .withMessage('Invalid accommodation ID');

const guestsRule = (optional = false) => {
  let rule = body('guests');
  if (optional) {
    rule = rule.optional();
  }

  return rule
    .custom((value) => typeof value === 'number' && Number.isInteger(value) && value >= 1)
    .withMessage('Guests must be an integer of at least 1');
};

const createReservationValidators = [
  accommodationIdRule(),
  checkInRule(),
  checkOutRule(),
  guestsRule()
];

const updateReservationValidators = [
  checkInRule(true),
  checkOutRule(true),
  guestsRule(true),
  body('status')
    .optional()
    .isString()
    .withMessage('Invalid reservation status')
    .bail()
    .isIn(RESERVATION_STATUSES)
    .withMessage('Invalid reservation status')
];

module.exports = {
  createReservationValidators,
  updateReservationValidators
};
