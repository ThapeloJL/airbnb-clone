const ALLOWED_FIELDS = [
  'title',
  'location',
  'description',
  'type',
  'bedrooms',
  'bathrooms',
  'guests',
  'price',
  'amenities',
  'images',
  'discount',
  'cleaningFee',
  'serviceFee',
  'enhancedCleaning',
  'selfCheckIn'
];

function pickAccommodationFields(body = {}) {
  const listing = {};

  ALLOWED_FIELDS.forEach((field) => {
    if (body[field] !== undefined) {
      listing[field] = body[field];
    }
  });

  return listing;
}

module.exports = {
  pickAccommodationFields
};