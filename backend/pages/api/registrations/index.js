const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const { registerStudent, getStudentRegistrations } = require('../../../services/registrationService');
const requireRole = require('../../../middleware/requireRole');
const cors = require('../../../middleware/cors');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    const auth = await verifyToken(req);
    requireRole(auth, ['student']);
    if (!auth.emailVerified && req.method === 'POST') throw { status: 403, message: 'Verify your university email before registering for events' };
    
    if (req.method === 'GET') {
      const registrations = await getStudentRegistrations(auth.id);
      res.status(200).json({ success: true, data: registrations });
    }
    
    if (req.method === 'POST') {
      const { eventId } = req.body;
      if (!eventId) throw { status: 400, message: 'EventId required' };
      
      const registration = await registerStudent(eventId, auth.id);
      res.status(201).json({ success: true, data: registration });
      return;
    }
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
