export const emptyForm = {
  title: '',
  location: 'Cape Town',
  description: '',
  type: 'Entire apartment',
  bedrooms: 1,
  bathrooms: 1,
  guests: 2,
  price: 500,
  amenities: [],
  images: [],
  discount: 0,
  cleaningFee: 0,
  serviceFee: 0
};

const NUMBER_FIELDS = [
  'bedrooms',
  'bathrooms',
  'guests',
  'price',
  'discount',
  'cleaningFee',
  'serviceFee'
];

export const STAY_FIELDS = [
  { field: 'bedrooms', label: 'Bedrooms', min: 0, max: 50 },
  { field: 'bathrooms', label: 'Bathrooms', min: 0, max: 50 },
  { field: 'guests', label: 'Guests', min: 1, max: 1000 },
  { field: 'price', label: 'Price per night', min: 1, max: 1000000 }
];

export const FEE_FIELDS = [
  { field: 'discount', label: 'Discount %', min: 0, max: 100 },
  { field: 'cleaningFee', label: 'Cleaning fee', min: 0, max: 1000000 },
  { field: 'serviceFee', label: 'Service fee', min: 0, max: 1000000 }
];

export function listingToForm(listing) {
  const form = { ...emptyForm };
  Object.keys(emptyForm).forEach((key) => {
    if (listing[key] != null) form[key] = listing[key];
  });
  form.amenities = listing.amenities || [];
  form.images = listing.images?.length ? listing.images : [];
  return form;
}

export function toListingPayload(form) {
  const payload = {};
  Object.keys(emptyForm).forEach((key) => {
    payload[key] = form[key];
  });
  payload.images = form.images.filter(Boolean);
  NUMBER_FIELDS.forEach((key) => {
    payload[key] = Number(form[key]);
  });
  return payload;
}

export function validateListing(form) {
  const errors = {};

  if (!form.title.trim()) errors.title = 'Title is required';
  if (!form.location.trim()) errors.location = 'Location is required';
  if (!form.description.trim()) errors.description = 'Description is required';
  if (!Number.isInteger(Number(form.guests)) || Number(form.guests) < 1 || Number(form.guests) > 1000) {
    errors.guests = 'Guests must be between 1 and 1000';
  }
  if (Number(form.price) <= 0 || Number(form.price) > 1000000) {
    errors.price = 'Price must be between 1 and 1,000,000';
  }
  if (Number(form.cleaningFee) > 1000000) errors.cleaningFee = 'Cleaning fee is too high';
  if (Number(form.serviceFee) > 1000000) errors.serviceFee = 'Service fee is too high';
  if (!form.images.filter(Boolean).length) errors.images = 'Add at least one image';

  return errors;
}
