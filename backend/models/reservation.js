const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },

    accommodation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Accommodation",
      required: [true, "Accommodation is required"],
    },

    // Snapshot of the listing's host so historical bookings remain accessible
    // even after the accommodation document is deleted.
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    checkIn: {
      type: Date,
      required: [true, "Check-in date is required"],
    },

    checkOut: {
      type: Date,
      required: [true, "Check-out date is required"],
    },

    guests: {
      type: Number,
      required: [true, "Number of guests is required"],
      min: [1, "At least one guest is required"],
    },

    nights: {
      type: Number,
      required: [true, "Number of nights is required"],
      min: [1, "Reservation must be at least one night"],
    },

    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price cannot be negative"],
    },

    subtotal: {
      type: Number,
      required: [true, "Subtotal is required"],
      min: [0, "Subtotal cannot be negative"],
    },

    discount: {
      type: Number,
      default: 0,
      min: [0, "Discount cannot be negative"],
    },

    cleaningFee: {
      type: Number,
      default: 0,
      min: [0, "Cleaning fee cannot be negative"],
    },

    serviceFee: {
      type: Number,
      default: 0,
      min: [0, "Service fee cannot be negative"],
    },

    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "confirmed",
    },
  },
  {
    timestamps: true,
  },
);

reservationSchema.index({
  accommodation: 1,
  checkIn: 1,
  checkOut: 1,
  status: 1,
});

reservationSchema.index({
  user: 1,
  createdAt: -1,
});

// Supports the public availability filter across all accommodations.
reservationSchema.index({
  status: 1,
  checkIn: 1,
  checkOut: 1,
  accommodation: 1,
});

module.exports = mongoose.model("Reservation", reservationSchema);