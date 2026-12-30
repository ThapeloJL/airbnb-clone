const jwt = require('jsonwebtoken');
const { createRefreshToken, ISSUER } = require('./createToken');

const COOKIE_NAME = 'airbnb_refresh';
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const ALLOWED_SAME_SITE_VALUES = new Set(['lax', 'strict', 'none']);

const getRefreshCookieOptions = () => {
  const configuredSameSite = (process.env.COOKIE_SAME_SITE || 'strict').toLowerCase();
  const sameSite = ALLOWED_SAME_SITE_VALUES.has(configuredSameSite)
    ? configuredSameSite
    : 'strict';
  const secure = process.env.NODE_ENV === 'production';

  if (sameSite === 'none' && !secure) {
    throw new Error('COOKIE_SAME_SITE=none requires NODE_ENV=production');
  }

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api/users',
    maxAge: REFRESH_MAX_AGE
  };
};

const parseCookies = (header = '') => header.split(';').reduce((cookies, part) => {
  const separator = part.indexOf('=');
  if (separator === -1) return cookies;
  const key = part.slice(0, separator).trim();
  const value = part.slice(separator + 1).trim();
  if (key) cookies[key] = decodeURIComponent(value);
  return cookies;
}, {});

const setRefreshCookie = (res, user) => {
  res.cookie(COOKIE_NAME, createRefreshToken(user), getRefreshCookieOptions());
};

const clearRefreshCookie = (res) => {
  res.clearCookie(COOKIE_NAME, getRefreshCookieOptions());
};

const verifyRefreshCookie = (req) => {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  if (!token) return null;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
      { issuer: ISSUER }
    );
    return decoded.type === 'refresh' ? decoded : null;
  } catch {
    return null;
  }
};

module.exports = {
  COOKIE_NAME,
  setRefreshCookie,
  clearRefreshCookie,
  verifyRefreshCookie,
  getRefreshCookieOptions
};
