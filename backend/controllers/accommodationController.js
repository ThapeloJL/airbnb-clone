const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Accommodation = require('../models/accommodation');
const Reservation = require('../models/reservation');
const { pickAccommodationFields } = require('../utils/pickAccommodationFields');
const { withListingLock, removeListingLock } = require('../utils/withListingLock');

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
      const escapedLocation = String(req.query.location).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.location = new RegExp(escapedLocation, 'i');
    }

    if (req.query.guests) {
      const guests = Number(req.query.guests);
      if (Number.isInteger(guests) && guests > 0) {
        filter.guests = { $gte: guests };
      }
    }

    let accommodations;
    let total;

    const requestedCheckIn = req.query.checkIn ? new Date(req.query.checkIn) : null;
    const requestedCheckOut = req.query.checkOut ? new Date(req.query.checkOut) : null;
    const hasDateFilter =
      requestedCheckIn &&
      requestedCheckOut &&
      !Number.isNaN(requestedCheckIn.getTime()) &&
      !Number.isNaN(requestedCheckOut.getTime()) &&
      requestedCheckOut > requestedCheckIn;

    if (hasDateFilter) {
      const [facet] = await Accommodation.aggregate([
        { $match: filter },
        {
          $lookup: {
            from: Reservation.collection.name,
            let: { accommodationId: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ['$accommodation', '$$accommodationId'] },
                      { $in: ['$status', ['pending', 'confirmed']] },
                      { $lt: ['$checkIn', requestedCheckOut] },
                      { $gt: ['$checkOut', requestedCheckIn] }
                    ]
                  }
                }
              },
              { $limit: 1 },
              { $project: { _id: 1 } }
            ],
            as: 'conflictingReservations'
          }
        },
        { $match: { conflictingReservations: { $size: 0 } } },
        { $project: { conflictingReservations: 0 } },
        {
          $facet: {
            items: [
              { $sort: { createdAt: -1 } },
              { $skip: skip },
              { $limit: limit },
              {
                $lookup: {
                  from: 'users',
                  localField: 'host',
                  foreignField: '_id',
                  pipeline: [{ $project: { name: 1 } }],
                  as: 'host'
                }
              },
              { $unwind: { path: '$host', preserveNullAndEmptyArrays: true } }
            ],
            meta: [{ $count: 'total' }]
          }
        }
      ]);

      accommodations = facet?.items || [];
      total = facet?.meta?.[0]?.total || 0;
    } else {
      [accommodations, total] = await Promise.all([
        Accommodation.find(filter)
          .populate('host', 'name')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Accommodation.countDocuments(filter)
      ]);
    }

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
        .populate('host', 'name')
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
      'name'
    );

    if (!accommodation) {
      return res.status(404).json({ success: false, message: 'Accommodation not found' });
    }

    res.status(200).json({ success: true, accommodation });
  } catch (error) {
    next(error);
  }
};

const getAccommodationAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid accommodation ID' });
    }

    const accommodation = await Accommodation.exists({ _id: id });
    if (!accommodation) {
      return res.status(404).json({ success: false, message: 'Accommodation not found' });
    }

    const today = new Date().toISOString().slice(0, 10);
    const from = req.query.from || today;
    const to = req.query.to || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const fromDate = new Date(`${from}T00:00:00.000Z`);
    const toDate = new Date(`${to}T00:00:00.000Z`);

    const reservations = await Reservation.find({
      accommodation: id,
      status: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: toDate },
      checkOut: { $gt: fromDate }
    })
      .select('checkIn checkOut')
      .sort({ checkIn: 1 });

    const bookedRanges = reservations.map((item) => ({
      checkIn: item.checkIn.toISOString().slice(0, 10),
      checkOut: item.checkOut.toISOString().slice(0, 10)
    }));

    res.status(200).json({ success: true, from, to, bookedRanges });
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

    const result = await withListingLock(accommodation._id, async () => {
      const todayUtc = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);

      const activeReservation = await Reservation.exists({
        accommodation: accommodation._id,
        status: { $in: ['pending', 'confirmed'] },
        checkOut: { $gt: todayUtc }
      });

      if (activeReservation) {
        return { conflict: true };
      }

      await accommodation.deleteOne();
      await removeListingLock(accommodation._id);
      return { deleted: true };
    });

    if (result.conflict) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete an accommodation with active reservations'
      });
    }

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
  getAccommodationAvailability,
  updateAccommodation,
  deleteAccommodation
};
