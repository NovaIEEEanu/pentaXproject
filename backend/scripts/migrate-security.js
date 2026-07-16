require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const result = await User.updateMany({}, { $set: { emailVerified: true } });
  await User.updateMany({ isActive: { $exists: false } }, { $set: { isActive: true } });
  await User.updateMany({ sessionVersion: { $exists: false } }, { $set: { sessionVersion: 0 } });
  console.log(`Migrated existing users: ${result.matchedCount}`);
  await mongoose.disconnect();
})().catch(error => { console.error(error.message); process.exit(1); });
