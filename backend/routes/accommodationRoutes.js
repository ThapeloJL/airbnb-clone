const express = require('express');

const {
  createAccommodation,
  getAccommodations,
  getHostAccommodations,
  getAccommodation,
  updateAccommodation,
  deleteAccommodation
} = require('../controllers/accommodationController');

const { auth, authorize } = require('../middleware/auth');
const {
  handleValidation,
  objectIdParam,
  requireBody
} = require('../middleware/validate');
const {
  createAccommodationValidators,
  updateAccommodationValidators,
  accommodationListQueryValidators,
  hostAccommodationQueryValidators
} = require('../validators/accommodationValidators');

const router = express.Router();

// GET /api/accommodations
router.get('/', accommodationListQueryValidators, handleValidation, getAccommodations);

// GET /api/accommodations/host
router.get(
  '/host',
  auth,
  authorize('host', 'admin'),
  hostAccommodationQueryValidators,
  handleValidation,
  getHostAccommodations
);

// GET /api/accommodations/:id
router.get('/:id', objectIdParam(), handleValidation, getAccommodation);

// POST /api/accommodations
router.post(
  '/',
  auth,
  authorize('host', 'admin'),
  requireBody,
  createAccommodationValidators,
  handleValidation,
  createAccommodation
);

// PUT /api/accommodations/:id
router.put(
  '/:id',
  auth,
  authorize('host', 'admin'),
  objectIdParam(),
  requireBody,
  updateAccommodationValidators,
  handleValidation,
  updateAccommodation
);

// DELETE /api/accommodations/:id
router.delete(
  '/:id',
  auth,
  authorize('host', 'admin'),
  objectIdParam(),
  handleValidation,
  deleteAccommodation
);

module.exports = router;