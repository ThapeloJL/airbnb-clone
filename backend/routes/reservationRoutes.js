const express = require('express');

const {
  createReservation,
  getAllReservations,
  getUserReservations,
  getHostReservations,
  getReservation,
  updateReservation,
  deleteReservation
} = require('../controllers/reservationController');

const { auth, authorize } = require('../middleware/auth');
const {
  handleValidation,
  objectIdParam,
  requireBody
} = require('../middleware/validate');
const {
  createReservationValidators,
  updateReservationValidators
} = require('../validators/reservationValidators');

const router = express.Router();

// All reservation routes require authentication
router.use(auth);

// POST /api/reservations
router.post(
  '/',
  requireBody,
  createReservationValidators,
  handleValidation,
  createReservation
);

// GET /api/reservations — admin sees every booking
router.get('/', authorize('admin'), getAllReservations);

// GET /api/reservations/user
router.get('/user', getUserReservations);

// GET /api/reservations/host
router.get('/host', authorize('host', 'admin'), getHostReservations);

// GET /api/reservations/:id
router.get('/:id', objectIdParam(), handleValidation, getReservation);

// PUT /api/reservations/:id
router.put(
  '/:id',
  objectIdParam(),
  requireBody,
  updateReservationValidators,
  handleValidation,
  updateReservation
);
// DELETE /api/reservations/:id
router.delete('/:id', objectIdParam(), handleValidation, deleteReservation);

module.exports = router;