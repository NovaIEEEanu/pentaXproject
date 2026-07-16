const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const Event = require('../../../models/Event');
const Registration = require('../../../models/Registration');
const cors = require('../../../middleware/cors');
const { validateEventInput } = require('../../../utils/validators');
const { processExpiredOffers } = require('../../../services/registrationService');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    
    if (req.method === 'GET') {
      await processExpiredOffers();
      const { search, category, date, status, scope } = req.query;
      let filter = {};
      
      // Try to get user from token
      let auth = null;
      try {
        auth = await verifyToken(req);
      } catch (err) {
        // No token provided - public user
      }
      
      // Organizer dashboard explicitly requests its own events. The public home
      // feed stays identical for guests and every signed-in role.
      if (scope === 'mine' && auth && auth.role === 'organizer') {
        filter.organizerId = auth.id;
      }
      else if (scope === 'all' && auth && auth.role === 'admin') {
        if (status) filter.status = status;
      }
      else {
        filter.status = 'approved';
      }
      
      if (search) filter.title = { $regex: search, $options: 'i' };
      const allowedCategories = ['academic','social','sports','career','other'];
      if (category && category !== 'all' && allowedCategories.includes(category)) filter.category = category;
      if (date) filter.date = { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) };
      
      const events = await Event.find(filter).populate('organizerId', 'name email').lean();
      
      // Add registered count
      const eventsWithCount = await Promise.all(
        events.map(async (event) => {
          const [count, waitlistedCount, offeredCount] = await Promise.all([
            Registration.countDocuments({ eventId: event._id, status: { $in: ['registered','offered'] } }),
            Registration.countDocuments({ eventId: event._id, status: 'waitlisted' }),
            Registration.countDocuments({ eventId: event._id, status: 'offered' })
          ]);
          return { ...event, registeredCount: count, waitlistedCount, offeredCount };
        })
      );
      
      return res.status(200).json({ success: true, data: eventsWithCount });
    }
    
    if (req.method === 'POST') {
      const auth = await verifyToken(req);
      if (auth.role !== 'organizer' && auth.role !== 'admin') {
        throw { status: 403, message: 'Only organizers can create events' };
      }
      if (auth.role === 'organizer') {
        const organizer = await require('../../../models/User').findById(auth.id).select('organizerStatus');
        if (organizer?.organizerStatus && organizer.organizerStatus !== 'approved') {
          throw { status: 403, message: 'Your organizer application must be approved before creating events' };
        }
      }
      
      const { title, description, date, location, capacity, category } = req.body;
      const validation = validateEventInput(req.body);
      if (!validation.valid) return res.status(400).json({ success: false, data: validation.errors, message: validation.errors[0] });
      
      const event = await Event.create({
        title: title.trim(), description: description.trim(), date, location: location.trim(),
        capacity: Number(capacity), category, organizerId: auth.id, status: 'pending'
      });
      
      res.status(201).json({ success: true, data: event });
      return;
    }
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
