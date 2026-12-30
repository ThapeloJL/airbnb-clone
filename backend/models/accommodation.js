const mongoose = require('mongoose');

const accommodationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },

    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },

    type: {
      type: String,
      required: [true, 'Accommodation type is required'],
      enum: [
        'Entire apartment',
        'Entire house',
        'Private room',
        'Shared room',
        'Hotel room'
      ]
    },

    bedrooms: {
      type: Number,
      required: [true, 'Number of bedrooms is required'],
      min: [0, 'Bedrooms cannot be negative']
    },

    bathrooms: {
      type: Number,
      required: [true, 'Number of bathrooms is required'],
      min: [0, 'Bathrooms cannot be negative']
    },

    guests: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'Accommodation must allow at least one guest']
    },

    price: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price cannot be negative']
    },

    amenities: {
      type: [String],
      default: []
    },

    images: {
      type: [String],
      required: [true, 'At least one image is required'],
      validate: {
        validator: function (images) {
          return images.length > 0;
        },
        message: 'At least one image is required'
      }
    },

    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100%']
    },

    cleaningFee: {
      type: Number,
      default: 0,
      min: [0, 'Cleaning fee cannot be negative']
    },

    serviceFee: {
      type: Number,
      default: 0,
      min: [0, 'Service fee cannot be negative']
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    reviews: {
      type: Number,
      default: 0,
      min: 0
    },

    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Host is required']
    },

    enhancedCleaning: {
      type: Boolean,
      default: false
    },

    selfCheckIn: {
      type: Boolean,
      default: false
    },

    specificRatings: {
      cleanliness: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      },

      communication: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      },

      checkIn: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      },

      accuracy: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      },

      location: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      },

      value: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
      }
    }
  },
  {
    timestamps: true
  }
);

accommodationSchema.index({
  location: 1,
  createdAt: -1
});

accommodationSchema.index({
  host: 1,
  createdAt: -1
});

accommodationSchema.index({
  createdAt: -1
});

module.exports = mongoose.model('Accommodation', accommodationSchema);