const connectDB = require('../../../../lib/db');
const { verifyToken } = require('../../../../middleware/auth');
const Event = require('../../../../models/Event');
const Registration = require('../../../../models/Registration');
const cors = require('../../../../middleware/cors');
const { validateEventInput } = require('../../../../utils/validators');
const { processExpiredOffers } = require('../../../../services/registrationService');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    const { id } = req.query;
    
    if (req.method === 'GET') {
      await processExpiredOffers(id);
      const event = await Event.findById(id).populate('organizerId', 'name bio interests experience').lean();
      if (!event) throw { status: 404, message: 'Event not found' };
      
      const count = await Registration.countDocuments({ eventId: id, status: { $in: ['registered','offered'] } });
      let currentRegistration = null;
      try {
        const auth = await verifyToken(req);
        if (auth.role === 'student') {
          currentRegistration = await Registration.findOne({ eventId: id, studentId: auth.id, status: { $ne: 'cancelled' } }).lean();
        }
      } catch (_) {}
      const data = { ...event, registeredCount: count, currentRegistration };
      
      return res.status(200).json({ success: true, data });
    }
    
    if (req.method === 'PATCH' || req.method === 'PUT') {
      const auth = await verifyToken(req);
      const event = await Event.findById(id);
      if (!event) throw { status: 404, message: 'Event not found' };
      if (event.organizerId.toString() !== auth.id && auth.role !== 'admin') {
        throw { status: 403, message: 'Not authorized' };
      }
      
      const { title, description, date, location, capacity, category } = req.body;
      const validation = validateEventInput({
        title: title ?? event.title, description: description ?? event.description,
        date: date ?? event.date, location: location ?? event.location,
        capacity: capacity ?? event.capacity, category: category ?? event.category
      });
      if (!validation.valid) return res.status(400).json({ success: false, data: validation.errors, message: validation.errors[0] });
      if (title) event.title = title;
      if (description) event.description = description;
      if (date) event.date = date;
      if (location) event.location = location;
      if (capacity !== undefined) event.capacity = Number(capacity);
      if (category) event.category = category;
      
      await event.save();
      res.status(200).json({ success: true, data: event });
      return;
    }
    
    if (req.method === 'DELETE') {
      const auth = await verifyToken(req);
      const event = await Event.findById(id);
      if (!event) throw { status: 404, message: 'Event not found' };
      if (event.organizerId.toString() !== auth.id && auth.role !== 'admin') {
        throw { status: 403, message: 'Not authorized' };
      }
      
      await Event.deleteOne({ _id: id });
      await Registration.deleteMany({ eventId: id });
      res.status(200).json({ success: true, message: 'Event deleted' });
      return;
    }
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
