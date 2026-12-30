const mongoose = require('mongoose');

// One document per accommodation serializes booking writes across processes.
const bookingLockSchema = new mongoose.Schema(
  {
    accommodation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accommodation',
      required: true,
      unique: true
    },
    owner: {
      type: String,
      default: null
    },
    lockedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('BookingLock', bookingLockSchema);
