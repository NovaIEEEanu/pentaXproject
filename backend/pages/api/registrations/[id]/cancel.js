const connectDB = require('../../../../lib/db');
const { verifyToken } = require('../../../../middleware/auth');
const { cancelRegistration } = require('../../../../services/registrationService');
const requireRole = require('../../../../middleware/requireRole');
const cors = require('../../../../middleware/cors');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    if (req.method !== 'PATCH') return res.status(405).end();
    
    const auth = await verifyToken(req);
    requireRole(auth, ['student']);
    const { id } = req.query;
    const registration = await cancelRegistration(id, auth.id);
    
    res.status(200).json({ success: true, data: registration });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
