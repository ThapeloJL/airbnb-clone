const crypto = require('crypto');
const BookingLock = require('../models/bookingLock');

const STALE_LOCK_MS = 30 * 1000;
const MAX_WAIT_MS = 4000;
const RETRY_BASE_MS = 25;
const RETRY_JITTER_MS = 50;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const retryDelay = () => RETRY_BASE_MS + Math.floor(Math.random() * RETRY_JITTER_MS);
let lockIndexReady;

// Ensure the unique index exists before relying on it for mutual exclusion.
const ensureLockIndex = () => {
  if (!lockIndexReady) lockIndexReady = BookingLock.init();
  return lockIndexReady;
};

function staleCutoff() {
  return new Date(Date.now() - STALE_LOCK_MS);
}

// Runs `work` while holding the per-accommodation lock in MongoDB.
// The lock is only released if we still own it, and stale locks are taken over.
async function withListingLock(accommodationId, work) {
  await ensureLockIndex();
  const owner = crypto.randomUUID();
  const deadline = Date.now() + MAX_WAIT_MS;

  while (Date.now() < deadline) {
    try {
      const lock = await BookingLock.findOneAndUpdate(
        {
          accommodation: accommodationId,
          $or: [{ owner: null }, { lockedAt: { $lt: staleCutoff() } }]
        },
        { $set: { owner, lockedAt: new Date() } },
        { upsert: true, new: true }
      );

      if (!lock || lock.owner !== owner) {
        await wait(retryDelay());
        continue;
      }

      try {
        return await work();
      } finally {
        await BookingLock.updateOne(
          { _id: lock._id, owner },
          { $set: { owner: null } }
        );
      }
    } catch (error) {
      if (error && error.code === 11000) {
        // Another request created the lock document first; retry on the existing doc.
        await wait(retryDelay());
        continue;
      }
      throw error;
    }
  }

  const error = new Error('Could not acquire a booking lock. Please try again.');
  error.statusCode = 503;
  throw error;
}

async function removeListingLock(accommodationId) {
  await BookingLock.deleteOne({ accommodation: accommodationId });
}

module.exports = { withListingLock, removeListingLock };
