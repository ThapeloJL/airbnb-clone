import cptRoom1 from '../assets/images/cape-town.jpg';
import cptRoom2 from '../assets/images/cape-town2.jpg';
import jhbRoom1 from '../assets/images/jhb-room1.jpg';
import jhbRoom2 from '../assets/images/jhb-room2.jpg';
import dbnRoom1 from '../assets/images/dbn-room1.jpg';
import ptaRoom1 from '../assets/images/pta-room1.jpg';
import stellenboschRoom1 from '../assets/images/stellenbosch-room1.jpg';
import stellenboschRoom2 from '../assets/images/stellenbosch-room2.jpg';
import stellenboschRoom3 from '../assets/images/stellenbosch-room3.jpg';
import knysnaRoom1 from '../assets/images/knysna-room1.jpg';
import hoedspruitRoom1 from '../assets/images/hoedspruit-room1.jpg';
import sandtonRoom from '../assets/images/sandton-room.jpg';

const API_ORIGIN = (
  import.meta.env.VITE_UPLOADS_ORIGIN ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')
).replace(/\/api\/?$/, '');

function fileNameFromSrc(src) {
  if (!src) return '';
  return String(src).split('?')[0].split('#')[0].split('/').pop().toLowerCase();
}

const LOCATION_IMAGES = {
  'cape town': {
    gallery: ['/images/cape-town-mansion.jpg', cptRoom1, cptRoom2],
    rooms: [cptRoom1, cptRoom2]
  },
  johannesburg: {
    gallery: ['/images/jhb-apartment.jpg', jhbRoom1, jhbRoom2],
    rooms: [jhbRoom1, jhbRoom2]
  },
  durban: {
    gallery: ['/images/durban-guesthouse.jpg', dbnRoom1],
    rooms: [dbnRoom1]
  },
  pretoria: {
    gallery: ['/images/pretoria-apartment.jpg', ptaRoom1],
    rooms: [ptaRoom1]
  },
  stellenbosch: {
    gallery: [
      '/images/stellenbosch-villa.jpg',
      stellenboschRoom1,
      stellenboschRoom2,
      stellenboschRoom3
    ],
    rooms: [stellenboschRoom1, stellenboschRoom2, stellenboschRoom3]
  },
  knysna: {
    gallery: ['/images/knysna-hotel.jpg', knysnaRoom1],
    rooms: [knysnaRoom1]
  },
  hoedspruit: {
    gallery: ['/images/hoedspruit.jpg', hoedspruitRoom1],
    rooms: [hoedspruitRoom1]
  },
  sandton: {
    gallery: ['/images/sandton-hotel.jpg', sandtonRoom],
    rooms: [sandtonRoom]
  }
};

const IMAGE_MAP = {};
Object.values(LOCATION_IMAGES).forEach(({ gallery, rooms }) => {
  [...gallery, ...rooms].forEach((src) => {
    IMAGE_MAP[fileNameFromSrc(src)] = src;
  });
});

function getLocationImages(location) {
  return LOCATION_IMAGES[String(location || '').trim().toLowerCase()] || null;
}

export function resolveListingImage(src, location) {
  if (/^https?:\/\//i.test(src || '')) return src;
  if (String(src || '').startsWith('/uploads/')) return `${API_ORIGIN}${src}`;

  const locationImages = getLocationImages(location);
  if (!locationImages) return IMAGE_MAP[fileNameFromSrc(src)] || src || '';

  const fileName = fileNameFromSrc(src);
  const match = [...locationImages.gallery, ...locationImages.rooms].find(
    (image) => fileNameFromSrc(image) === fileName
  );

  return match || locationImages.gallery[0];
}

export function getListingImages(listing, count = 5) {
  const unique = [];
  const addImage = (image) => {
    if (image && !unique.includes(image)) unique.push(image);
  };

  (listing?.images || []).forEach((image) => {
    addImage(resolveListingImage(image, listing?.location));
  });
  (getLocationImages(listing?.location)?.gallery || []).forEach(addImage);

  if (!unique.length) return [];
  return Array.from({ length: count }, (_, index) => unique[index % unique.length]);
}

export function getSleepImages(listing) {
  const rooms = getLocationImages(listing?.location)?.rooms || [];
  if (!rooms.length) return [];

  const bedroomCount = Math.max(Number(listing?.bedrooms) || 1, 1);
  return Array.from({ length: bedroomCount }, (_, index) => rooms[index % rooms.length]);
}
