const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Accommodation = require('../models/accommodation');
const Reservation = require('../models/reservation');
const { pickAccommodationFields } = require('../utils/pickAccommodationFields');

const createAccommodation = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const accommodation = await Accommodation.create({
      ...pickAccommodationFields(req.body),
      host: req.user.userId
    });

    res.status(201).json({
      success: true,
      message: 'Accommodation created successfully',
      accommodation
    });
  } catch (error) {
    next(error);
  }
};

const getAccommodations = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
    const skip = (page - 1) * limit;
    const filter = {};

    if (req.query.location) {
      filter.location = new RegExp(req.query.location, 'i');
    }

    if (req.query.guests) {
      const guests = Number(req.query.guests);
      if (Number.isInteger(guests) && guests > 0) {
        filter.guests = { $gte: guests };
      }
    }

    if (req.query.checkIn && req.query.checkOut) {
      const requestedCheckIn = new Date(req.query.checkIn);
      const requestedCheckOut = new Date(req.query.checkOut);

      if (
        !Number.isNaN(requestedCheckIn.getTime()) &&
        !Number.isNaN(requestedCheckOut.getTime()) &&
        requestedCheckOut > requestedCheckIn
      ) {
        const overlappingReservations = await Reservation.find({
          status: { $in: ['pending', 'confirmed'] },
          checkIn: { $lt: requestedCheckOut },
          checkOut: { $gt: requestedCheckIn }
        }).select('accommodation');

        const unavailableIds = overlappingReservations.map(
          (reservation) => reservation.accommodation
        );

        if (unavailableIds.length > 0) {
          filter._id = { $nin: unavailableIds };
        }
      }
    }

    const [accommodations, total] = await Promise.all([
      Accommodation.find(filter)
        .populate('host', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Accommodation.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: accommodations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      accommodations
    });
  } catch (error) {
    next(error);
  }
};

const getHostAccommodations = async (req, res, next) => {
  try {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 50);
    const skip = (page - 1) * limit;
    const filter = { host: req.user.userId };

    const [accommodations, total] = await Promise.all([
      Accommodation.find(filter)
        .populate('host', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Accommodation.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: accommodations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      accommodations
    });
  } catch (error) {
    next(error);
  }
};

const getAccommodation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid accommodation ID' });
    }

    const accommodation = await Accommodation.findById(req.params.id).populate(
      'host',
      'name email'
    );

    if (!accommodation) {
      return res.status(404).json({ success: false, message: 'Accommodation not found' });
    }

    res.status(200).json({ success: true, accommodation });
  } catch (error) {
    next(error);
  }
};

const updateAccommodation = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid accommodation ID' });
    }

    const accommodation = await Accommodation.findById(req.params.id);
    if (!accommodation) {
      return res.status(404).json({ success: false, message: 'Accommodation not found' });
    }

    if (accommodation.host.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this accommodation'
      });
    }

    Object.assign(accommodation, pickAccommodationFields(req.body));
    await accommodation.save();

    res.status(200).json({
      success: true,
      message: 'Accommodation updated successfully',
      accommodation
    });
  } catch (error) {
    next(error);
  }
};

const deleteAccommodation = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid accommodation ID' });
    }

    const accommodation = await Accommodation.findById(req.params.id);
    if (!accommodation) {
      return res.status(404).json({ success: false, message: 'Accommodation not found' });
    }

    if (accommodation.host.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this accommodation'
      });
    }

    const today = new Date();
    const todayUtc = new Date(Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    ));

    const activeReservation = await Reservation.exists({
      accommodation: accommodation._id,
      status: { $in: ['pending', 'confirmed'] },
      checkOut: { $gt: todayUtc }
    });

    if (activeReservation) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete an accommodation with active reservations'
      });
    }

    await accommodation.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Accommodation deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAccommodation,
  getAccommodations,
  getHostAccommodations,
  getAccommodation,
  updateAccommodation,
  deleteAccommodation
};
