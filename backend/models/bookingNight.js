const mongoose = require('mongoose');

const bookingNightSchema = new mongoose.Schema(
  {
    accommodation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accommodation',
      required: true
    },
    night: {
      type: Date,
      required: true
    },
    reservation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reservation',
      required: true
    }
  },
  { timestamps: true }
);

bookingNightSchema.index(
  { accommodation: 1, night: 1 },
  { unique: true }
);
bookingNightSchema.index({ reservation: 1 });

module.exports = mongoose.model('BookingNight', bookingNightSchema);
