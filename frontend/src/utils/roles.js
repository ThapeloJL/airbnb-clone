export function listingsPathFor(role) {
  return role === 'admin' ? '/admin/view-listings' : '/dashboard';
}

export function homeAfterLogin(role) {
  if (role === 'admin') return '/admin/view-listings';
  if (role === 'host') return '/dashboard';
  return '/';
}

export function reservationsEndpoint(role) {
  if (role === 'host') return '/reservations/host';
  if (role === 'admin') return '/reservations';
  return '/reservations/user';
}
