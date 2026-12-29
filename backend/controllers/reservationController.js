const mongoose = require('mongoose');
const { validationResult } = require('express-validator');

const Reservation = require("../models/reservation");
const Accommodation = require("../models/accommodation");

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const ACTIVE_RESERVATION_STATUSES = ['pending', 'confirmed'];

const toCalendarDateString = (value) => {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }

  const date = new Date(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayCalendarDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseCalendarDateUtc = (value) => {
  const [year, month, day] = toCalendarDateString(value).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

const nightsBetweenCalendarDates = (startDate, endDate) => {
  return Math.round((endDate.getTime() - startDate.getTime()) / MILLISECONDS_PER_DAY);
};

// Create reservation
const createReservation = async (req, res, next) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { accommodation, checkIn, checkOut, guests } = req.body;

    // Validate required fields
    if (!accommodation || !checkIn || !checkOut || !guests) {
      return res.status(400).json({
        success: false,
        message: "Accommodation, check-in, check-out and guests are required",
      });
    }

    // Find accommodation
    const listing = await Accommodation.findById(accommodation);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Accommodation not found",
      });
    }

    // Validate dates using calendar dates so timezone offsets don't shift days
    const startDate = parseCalendarDateUtc(checkIn);
    const endDate = parseCalendarDateUtc(checkOut);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid check-in or check-out date",
      });
    }

    if (toCalendarDateString(checkIn) < todayCalendarDateString()) {
      return res.status(400).json({
        success: false,
        message: "Check-in date cannot be in the past",
      });
    }

    const nights = nightsBetweenCalendarDates(startDate, endDate);

    if (nights < 1) {
      return res.status(400).json({
        success: false,
        message: "Check-out date must be after check-in date",
      });
    }

    if (nights > 365) {
      return res.status(400).json({
        success: false,
        message: "Stay cannot exceed 365 nights",
      });
    }

    // Validate guests
    if (!Number.isInteger(guests) || guests < 1 || guests > listing.guests) {
      return res.status(400).json({
        success: false,
        message: `This accommodation allows a maximum of ${listing.guests} guests`,
      });
    }

    // Check for overlapping reservations
    const overlappingReservation = await Reservation.findOne({
      accommodation,
      status: {
        $in: ACTIVE_RESERVATION_STATUSES,
      },
      checkIn: {
        $lt: endDate,
      },
      checkOut: {
        $gt: startDate,
      },
    });

    if (overlappingReservation) {
      return res.status(409).json({
        success: false,
        message:
          "This accommodation is already reserved for the selected dates",
      });
    }

    // Calculate pricing
    const pricePerNight = listing.price;

    const subtotal = pricePerNight * nights;

    let discount = 0;

    if (nights >= 3 && listing.discount > 0) {
      discount = subtotal * (listing.discount / 100);
    }

    const discountedSubtotal = subtotal - discount;

    const cleaningFee = listing.cleaningFee;
    const serviceFee = listing.serviceFee;

    const totalPrice =
      discountedSubtotal + cleaningFee + serviceFee;

    const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const ACTIVE_RESERVATION_STATUSES = ['pending', 'confirmed'];

const toCalendarDateString = (value) => {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }

  const date = new Date(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayCalendarDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseCalendarDateUtc = (value) => {
  const [year, month, day] = toCalendarDateString(value).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

const nightsBetweenCalendarDates = (startDate, endDate) => {
  return Math.round((endDate.getTime() - startDate.getTime()) / MILLISECONDS_PER_DAY);
};

// Create reservation
    const reservation = await Reservation.create({
      user: req.user.userId,
      accommodation,
      checkIn: startDate,
      checkOut: endDate,
      guests,
      nights,
      pricePerNight,
      subtotal,
      discount,
      cleaningFee,
      serviceFee,
      totalPrice,
      status: "confirmed",
    });

    // Guard against concurrent double-bookings: earlier _id wins
    const concurrentConflict = await Reservation.findOne({
      _id: { $lt: reservation._id },
      accommodation,
      status: { $in: ACTIVE_RESERVATION_STATUSES },
      checkIn: { $lt: endDate },
      checkOut: { $gt: startDate },
    });

    if (concurrentConflict) {
      await reservation.deleteOne();
      return res.status(409).json({
        success: false,
        message:
          "This accommodation is already reserved for the selected dates",
      });
    }

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate("user", "name email")
      .populate("accommodation", "title location price images host");

    res.status(201).json({
      success: true,
      message: "Reservation created successfully",
      reservation: populatedReservation,
    });
  } catch (error) {
    next(error);
  }
};

// Admin list of every reservation
const getAllReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find()
      .populate('user', 'name email')
      .populate('accommodation', 'title location price images')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations
    });
  } catch (error) {
    next(error);
  }
};

// Get reservations for logged-in user
const getUserReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({
      user: req.user.userId,
    })
      .populate("accommodation", "title location price images type")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations,
    });
  } catch (error) {
    next(error);
  }
};

// Get reservations for host's accommodations
const getHostReservations = async (req, res, next) => {
  try {
    const accommodations = await Accommodation.find({
      host: req.user.userId,
    }).select("_id");

    const accommodationIds = accommodations.map((item) => item._id);

    const reservations = await Reservation.find({
      accommodation: {
        $in: accommodationIds,
      },
    })
      .populate("user", "name email")
      .populate("accommodation", "title location price images")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations,
    });
  } catch (error) {
    next(error);
  }
};

// Get one reservation
const getReservation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reservation ID'
      });
    }

    const reservation = await Reservation.findById(req.params.id)
      .populate("user", "name email")
      .populate("accommodation", "title location price images host");

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    // Only the reservation owner or the accommodation host
    // can view the reservation
    const isUser = reservation.user?._id?.toString() === req.user.userId;

    const accommodationHost = reservation.accommodation?.host?.toString();

    const isHost = accommodationHost === req.user.userId;

    if (!isUser && !isHost && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this reservation",
      });
    }

    res.status(200).json({
      success: true,
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

// Update reservation
const updateReservation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reservation ID'
      });
    }

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    // Only reservation owner or admin can update
    if (
      reservation.user.toString() !== req.user.userId &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this reservation",
      });
    }

    const { checkIn, checkOut, guests, status } = req.body;
    const isAdmin = req.user.role === "admin";
    const isReactivating =
      status !== undefined &&
      ACTIVE_RESERVATION_STATUSES.includes(status) &&
      !ACTIVE_RESERVATION_STATUSES.includes(reservation.status);

    if (status !== undefined && status !== reservation.status && !isAdmin) {
      if (status !== "cancelled") {
        return res.status(403).json({
          success: false,
          message: "You may only cancel your reservation",
        });
      }
    }

    if (checkIn !== undefined || checkOut !== undefined || guests !== undefined || isReactivating) {
      const startDate = parseCalendarDateUtc(checkIn ?? reservation.checkIn);
      const endDate = parseCalendarDateUtc(checkOut ?? reservation.checkOut);
      const startCalendar = toCalendarDateString(checkIn ?? reservation.checkIn);

      if (startCalendar < todayCalendarDateString()) {
        return res.status(400).json({
          success: false,
          message: "Check-in date cannot be in the past",
        });
      }

      const nights = nightsBetweenCalendarDates(startDate, endDate);

      if (nights < 1) {
        return res.status(400).json({
          success: false,
          message: "Check-out date must be after check-in date",
        });
      }

      if (nights > 365) {
        return res.status(400).json({
          success: false,
          message: "Stay cannot exceed 365 nights",
        });
      }

      const accommodation = await Accommodation.findById(
        reservation.accommodation,
      );

      if (!accommodation) {
        return res.status(404).json({
          success: false,
          message: "Accommodation not found",
        });
      }

      const targetStatus = status ?? reservation.status;
      if (ACTIVE_RESERVATION_STATUSES.includes(targetStatus)) {
        const overlappingReservation = await Reservation.findOne({
          _id: { $ne: reservation._id },
          accommodation: reservation.accommodation,
          status: {
            $in: ACTIVE_RESERVATION_STATUSES,
          },
          checkIn: {
            $lt: endDate,
          },
          checkOut: {
            $gt: startDate,
          },
        });

        if (overlappingReservation) {
          return res.status(409).json({
            success: false,
            message:
              "This accommodation is already reserved for the selected dates",
          });
        }
      }

      const newGuests = guests ?? reservation.guests;

      if (!Number.isInteger(newGuests) || newGuests < 1 || newGuests > accommodation.guests) {
        return res.status(400).json({
          success: false,
          message: `This accommodation allows a maximum of ${accommodation.guests} guests`,
        });
      }

      const subtotal = accommodation.price * nights;

      let discount = 0;

      if (nights >= 3 && accommodation.discount > 0) {
        discount = subtotal * (accommodation.discount / 100);
      }

      const totalPrice =
        subtotal -
        discount +
        accommodation.cleaningFee +
        accommodation.serviceFee;

      reservation.checkIn = startDate;
      reservation.checkOut = endDate;
      reservation.guests = newGuests;
      reservation.nights = nights;
      reservation.pricePerNight = accommodation.price;
      reservation.subtotal = subtotal;
      reservation.discount = discount;
      reservation.cleaningFee = accommodation.cleaningFee;
      reservation.serviceFee = accommodation.serviceFee;
      reservation.totalPrice = totalPrice;
    }

    if (status !== undefined) {
      reservation.status = status;
    }

    await reservation.save();

    res.status(200).json({
      success: true,
      message: "Reservation updated successfully",
      reservation,
    });
  } catch (error) {
    next(error);
  }
};

// Delete reservation
const deleteReservation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reservation ID'
      });
    }
    
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    // Only reservation owner or admin can delete
    if (
      reservation.user.toString() !== req.user.userId &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this reservation",
      });
    }

    await reservation.deleteOne();

    res.status(200).json({
      success: true,
      message: "Reservation deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getAllReservations,
  getUserReservations,
  getHostReservations,
  getReservation,
  updateReservation,
  deleteReservation,
};