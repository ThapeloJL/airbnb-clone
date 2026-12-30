import { format } from 'date-fns';

export function formatMoney(value) {
  return Number(value || 0).toFixed(2);
}

export function countLabel(value, singular, plural) {
  const count = Number(value) || 0;
  return `${count} ${count === 1 ? singular : plural}`;
}

export function parseDate(value) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toDateValue(date) {
  return date ? format(date, 'yyyy-MM-dd') : '';
}

export function amenityLabel(item) {
  if (item.toLowerCase() === 'tv') {
    return 'TV';
  }

  return item
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) {
    return 0;
  }

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

  return diff > 0 ? diff : 0;
}
