const mongoose = require('mongoose');
const { validationResult } = require('express-validator');

const Reservation = require("../models/reservation");
const Accommodation = require("../models/accommodation");
const BookingNight = require("../models/bookingNight");
const { withListingLock } = require("../utils/withListingLock");

const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const ACTIVE_RESERVATION_STATUSES = ['pending', 'confirmed'];

const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const paginationFromQuery = (query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 20, 1), 50);
  return { page, limit, skip: (page - 1) * limit };
};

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

const todayCalendarDateString = () => new Date().toISOString().slice(0, 10);

const parseCalendarDateUtc = (value) => {
  const [year, month, day] = toCalendarDateString(value).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

const nightsBetweenCalendarDates = (startDate, endDate) => {
  return Math.round((endDate.getTime() - startDate.getTime()) / MILLISECONDS_PER_DAY);
};

const bookingNights = (startDate, endDate) => {
  const nights = [];
  const cursor = new Date(startDate);

  while (cursor < endDate) {
    nights.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return nights;
};

const claimBookingNights = async ({ accommodation, reservation, startDate, endDate }) => {
  const existingNights = await BookingNight.find({ reservation }).select('night');
  const existingKeys = new Set(
    existingNights.map(({ night }) => night.toISOString().slice(0, 10))
  );
  const nightsToClaim = bookingNights(startDate, endDate).filter(
    (night) => !existingKeys.has(night.toISOString().slice(0, 10))
  );

  if (!nightsToClaim.length) {
    return;
  }

  await BookingNight.insertMany(
    nightsToClaim.map((night) => ({
      accommodation,
      night,
      reservation
    })),
    { ordered: true }
  );
};

const isDuplicateKeyError = (error) => error && error.code === 11000;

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

    // Serialize overlap check + insert per accommodation to prevent double bookings.
    const result = await withListingLock(accommodation, async () => {
      const overlappingReservation = await Reservation.findOne({
        accommodation,
        status: { $in: ACTIVE_RESERVATION_STATUSES },
        checkIn: { $lt: endDate },
        checkOut: { $gt: startDate },
      });

      if (overlappingReservation) {
        return { conflict: true };
      }

      // Calculate pricing from the database listing, never from the request body.
      const pricePerNight = listing.price;
      const subtotal = roundMoney(pricePerNight * nights);
      const discount = nights >= 3 && listing.discount > 0
        ? roundMoney(subtotal * (listing.discount / 100))
        : 0;
      const cleaningFee = roundMoney(listing.cleaningFee || 0);
      const serviceFee = roundMoney(listing.serviceFee || 0);
      const totalPrice = roundMoney(subtotal - discount + cleaningFee + serviceFee);

      const reservationId = new mongoose.Types.ObjectId();

      try {
        await claimBookingNights({
          accommodation,
          reservation: reservationId,
          startDate,
          endDate
        });
      } catch (error) {
        if (isDuplicateKeyError(error)) {
          return { conflict: true };
        }
        throw error;
      }

      try {
        const reservation = await Reservation.create({
          _id: reservationId,
          user: req.user.userId,
          accommodation,
          host: listing.host,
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

        return { reservation };
      } catch (error) {
        await BookingNight.deleteMany({ reservation: reservationId });
        throw error;
      }
    });

    if (result.conflict) {
      return res.status(409).json({
        success: false,
        message: "This accommodation is already reserved for the selected dates",
      });
    }

    const populatedReservation = await Reservation.findById(result.reservation._id)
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
    const { page, limit, skip } = paginationFromQuery(req.query);
    const [reservations, total] = await Promise.all([
      Reservation.find()
        .populate('user', 'name email')
        .populate('accommodation', 'title location price images')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Reservation.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      count: reservations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      reservations
    });
  } catch (error) {
    next(error);
  }
};

// Get reservations for logged-in user
const getUserReservations = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginationFromQuery(req.query);
    const filter = { user: req.user.userId };
    const [reservations, total] = await Promise.all([
      Reservation.find(filter)
        .populate("accommodation", "title location price images type")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Reservation.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: reservations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      reservations,
    });
  } catch (error) {
    next(error);
  }
};

// Get reservations for host's accommodations
const getHostReservations = async (req, res, next) => {
  try {
    const { page, limit, skip } = paginationFromQuery(req.query);
    const accommodations = await Accommodation.find({
      host: req.user.userId,
    }).select("_id");

    const accommodationIds = accommodations.map((item) => item._id);
    const filter = {
      $or: [
        { accommodation: { $in: accommodationIds } },
        { host: req.user.userId }
      ]
    };

    const [reservations, total] = await Promise.all([
      Reservation.find(filter)
        .populate("user", "name email")
        .populate("accommodation", "title location price images")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Reservation.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: reservations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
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

    const isHost =
      accommodationHost === req.user.userId ||
      reservation.host?.toString() === req.user.userId;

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

    const result = await withListingLock(reservation.accommodation, async () => {
      const isEditingDetails =
        checkIn !== undefined || checkOut !== undefined || guests !== undefined;

      if (
        isEditingDetails &&
        !ACTIVE_RESERVATION_STATUSES.includes(reservation.status) &&
        !isReactivating
      ) {
        return {
          errorStatus: 409,
          message: "Cannot edit a cancelled or completed reservation",
        };
      }

      if (isEditingDetails || isReactivating) {
        const startDate = parseCalendarDateUtc(checkIn ?? reservation.checkIn);
        const endDate = parseCalendarDateUtc(checkOut ?? reservation.checkOut);
        const startCalendar = toCalendarDateString(checkIn ?? reservation.checkIn);

        if (startCalendar < todayCalendarDateString()) {
          return { errorStatus: 400, message: "Check-in date cannot be in the past" };
        }

        const nights = nightsBetweenCalendarDates(startDate, endDate);

        if (nights < 1) {
          return { errorStatus: 400, message: "Check-out date must be after check-in date" };
        }

        if (nights > 365) {
          return { errorStatus: 400, message: "Stay cannot exceed 365 nights" };
        }

        const accommodation = await Accommodation.findById(reservation.accommodation);

        if (!accommodation) {
          return { errorStatus: 404, message: "Accommodation not found" };
        }

        const targetStatus = status ?? reservation.status;
        if (ACTIVE_RESERVATION_STATUSES.includes(targetStatus)) {
          const overlappingReservation = await Reservation.findOne({
            _id: { $ne: reservation._id },
            accommodation: reservation.accommodation,
            status: { $in: ACTIVE_RESERVATION_STATUSES },
            checkIn: { $lt: endDate },
            checkOut: { $gt: startDate },
          });

          if (overlappingReservation) {
            return {
              errorStatus: 409,
              message: "This accommodation is already reserved for the selected dates",
            };
          }
        }

        const newGuests = guests ?? reservation.guests;

        if (!Number.isInteger(newGuests) || newGuests < 1 || newGuests > accommodation.guests) {
          return {
            errorStatus: 400,
            message: `This accommodation allows a maximum of ${accommodation.guests} guests`,
          };
        }

        const subtotal = roundMoney(accommodation.price * nights);
        const discount = nights >= 3 && accommodation.discount > 0
          ? roundMoney(subtotal * (accommodation.discount / 100))
          : 0;
        const cleaningFee = roundMoney(accommodation.cleaningFee || 0);
        const serviceFee = roundMoney(accommodation.serviceFee || 0);
        const totalPrice = roundMoney(subtotal - discount + cleaningFee + serviceFee);

        reservation.checkIn = startDate;
        reservation.checkOut = endDate;
        reservation.guests = newGuests;
        reservation.nights = nights;
        reservation.pricePerNight = accommodation.price;
        reservation.subtotal = subtotal;
        reservation.discount = discount;
        reservation.cleaningFee = cleaningFee;
        reservation.serviceFee = serviceFee;
        reservation.totalPrice = totalPrice;
      }

      const isDateEdit = checkIn !== undefined || checkOut !== undefined;
      const shouldClaimNights = isDateEdit || isReactivating;
      let claimedNights = false;

      if (shouldClaimNights) {
        const startDate = parseCalendarDateUtc(checkIn ?? reservation.checkIn);
        const endDate = parseCalendarDateUtc(checkOut ?? reservation.checkOut);

        try {
          await claimBookingNights({
            accommodation: reservation.accommodation,
            reservation: reservation._id,
            startDate,
            endDate
          });
          claimedNights = true;
        } catch (error) {
          if (isDuplicateKeyError(error)) {
            return {
              errorStatus: 409,
              message: "This accommodation is already reserved for the selected dates",
            };
          }
          throw error;
        }
      }

      if (status !== undefined) {
        reservation.status = status;
      }

      try {
        await reservation.save();

        if (claimedNights) {
          const startDate = parseCalendarDateUtc(checkIn ?? reservation.checkIn);
          const endDate = parseCalendarDateUtc(checkOut ?? reservation.checkOut);
          await BookingNight.deleteMany({
            reservation: reservation._id,
            $or: [
              { night: { $lt: startDate } },
              { night: { $gte: endDate } }
            ]
          });
        } else if (status === 'cancelled' || status === 'completed') {
          await BookingNight.deleteMany({ reservation: reservation._id });
        }

        return { reservation };
      } catch (error) {
        if (claimedNights) {
          await BookingNight.deleteMany({
            reservation: reservation._id,
            night: {
              $gte: parseCalendarDateUtc(checkIn ?? reservation.checkIn),
              $lt: parseCalendarDateUtc(checkOut ?? reservation.checkOut)
            }
          });
        }
        throw error;
      }
    });

    if (result.errorStatus) {
      return res.status(result.errorStatus).json({
        success: false,
        message: result.message,
      });
    }

    res.status(200).json({
      success: true,
      message: "Reservation updated successfully",
      reservation: result.reservation,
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

    await BookingNight.deleteMany({ reservation: reservation._id });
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