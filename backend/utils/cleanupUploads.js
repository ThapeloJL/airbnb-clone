// Removes upload files older than 7 days that are not referenced by any listing.
// Run periodically, e.g. `npm run cleanup:uploads --prefix backend`.
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const connectDB = require('../config/db');
const Accommodation = require('../models/accommodation');

const uploadDir = path.join(__dirname, '../uploads');
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const cleanupUploads = async () => {
  await connectDB();

  const used = await Accommodation.distinct('images');
  const usedNames = new Set(used.map((image) => path.basename(String(image).split('?')[0])));

  let removed = 0;
  const now = Date.now();

  for (const name of fs.readdirSync(uploadDir)) {
    const filePath = path.join(uploadDir, name);
    if (!fs.statSync(filePath).isFile()) continue;
    if (usedNames.has(name)) continue;
    if (now - fs.statSync(filePath).mtimeMs < MAX_AGE_MS) continue;

    fs.unlinkSync(filePath);
    removed += 1;
  }

  console.log(`Removed ${removed} unreferenced upload(s)`);
  await require('mongoose').disconnect();
};

if (require.main === module) {
  cleanupUploads().catch((error) => {
    console.error('Upload cleanup failed:', error.message);
    process.exit(1);
  });
}

module.exports = { cleanupUploads };
