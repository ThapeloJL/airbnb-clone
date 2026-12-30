// Bootstrap or promote an admin account:
//   node utils/createAdmin.js "Admin Name" "admin@example.com" "StrongPass123"
require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/user');

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.error('Usage: node utils/createAdmin.js "<name>" "<email>" "<password>"');
  process.exit(1);
}

const run = async () => {
  await connectDB();

  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log(`Promoted existing user ${existing.email} to admin`);
  } else {
    await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 12),
      role: 'admin'
    });
    console.log(`Created admin ${email.trim().toLowerCase()}`);
  }

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error('Could not create admin:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
