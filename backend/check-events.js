const mongoose = require('mongoose');
const Event = require('./models/Event');
require('dotenv').config({ path: '.env.local' });

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    const events = await Event.find({}, 'title status organizerId createdAt').sort({createdAt: -1});
    console.log('\n📋 All Events in Database:');
    console.log('================================');
    events.forEach((e, i) => {
      console.log(`${i+1}. ${e.title} - Status: ${e.status} - Created: ${e.createdAt.toLocaleDateString()}`);
    });
    
    console.log('\n✅ Total Events: ' + events.length);
    await mongoose.connection.close();
  } catch (err) {
    console.error('Error:', err.message);
  }
})();
