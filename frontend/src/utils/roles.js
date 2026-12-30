export function listingsPathFor(role) {
  return role === 'host' || role === 'admin'
    ? '/admin/view-listings'
    : '/dashboard';
}

export function homeAfterLogin(role) {
  if (role === 'host' || role === 'admin') return '/admin/view-listings';
  return '/';
}

export function reservationsEndpoint(role) {
  if (role === 'host') return '/reservations/host';
  if (role === 'admin') return '/reservations';
  return '/reservations/user';
}
