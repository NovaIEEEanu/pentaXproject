const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const Event = require('../../../models/Event');
const Registration = require('../../../models/Registration');
const cors = require('../../../middleware/cors');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    const auth = await verifyToken(req);
    if (auth.role !== 'admin') throw { status: 403, message: 'Admin only' };
    
    if (req.method === 'GET') {
      const { status } = req.query;
      let filter = {};
      if (status) filter.status = status;
      
      const events = await Event.find(filter).populate('organizerId', 'name email').lean();
      const eventsWithCount = await Promise.all(
        events.map(async (event) => {
          const [count, waitlistedCount] = await Promise.all([
            Registration.countDocuments({ eventId: event._id, status: { $in: ['registered','offered'] } }),
            Registration.countDocuments({ eventId: event._id, status: 'waitlisted' })
          ]);
          return { ...event, registeredCount: count, waitlistedCount };
        })
      );
      
      return res.status(200).json({ success: true, data: eventsWithCount });
    }
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
