import janePhoto from '../assets/images/profile.jpg';
import maggiePhoto from '../assets/images/profile2.jpg';
import maryPhoto from '../assets/images/profile3.jpg';

const HOST_PROFILES = [
  { name: 'Jenny Doe', photo: janePhoto },
  { name: 'Maggie Jones', photo: maggiePhoto },
  { name: 'Mary Smith', photo: maryPhoto }
];

export function getHostProfile(listing) {
  const apiName = String(listing?.host?.name || '').trim().toLowerCase();
  const namedHost = HOST_PROFILES.find(
    (host) => host.name.toLowerCase() === apiName
  );
  if (namedHost) return namedHost;

  const key = String(listing?._id || listing?.title || '0');
  let total = 0;
  for (let index = 0; index < key.length; index += 1) {
    total += key.charCodeAt(index);
  }
  return HOST_PROFILES[total % HOST_PROFILES.length];
}
