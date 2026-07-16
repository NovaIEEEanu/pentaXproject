const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const User = require('../../../models/User');
const cors = require('../../../middleware/cors');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    const auth = await verifyToken(req);
    if (auth.role !== 'organizer') throw { status: 403, message: 'Organizer only' };
    const user = await User.findById(auth.id);
    if (!user) throw { status: 404, message: 'User not found' };
    if (req.method === 'GET') return res.status(200).json({ success: true, data: user });
    if (req.method === 'POST') {
      const message = String(req.body?.message || '').trim();
      if (!message) return res.status(400).json({ success: false, message: 'Message is required' });
      user.applicationMessages.push({ senderId: auth.id, senderRole: 'organizer', message });
      if (user.organizerStatus === 'rejected') user.organizerStatus = 'pending';
      await user.save();
      return res.status(201).json({ success: true, data: user, message: 'Message sent' });
    }
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (err) { return res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' }); }
}
