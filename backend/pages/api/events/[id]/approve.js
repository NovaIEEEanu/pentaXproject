const connectDB = require('../../../../lib/db');
const { verifyToken } = require('../../../../middleware/auth');
const Event = require('../../../../models/Event');
const cors = require('../../../../middleware/cors');
const audit = require('../../../../utils/audit');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    if (req.method !== 'PATCH') return res.status(405).end();
    
    const auth = await verifyToken(req);
    if (auth.role !== 'admin') throw { status: 403, message: 'Admin only' };
    
    const { id } = req.query;
    const { action, note } = req.body;
    
    const event = await Event.findById(id);
    if (!event) throw { status: 404, message: 'Event not found' };
    
    const cleanNote = String(note || '').trim();
    if (action === 'approve') event.status = 'approved';
    else if (action === 'reject') {
      if (!cleanNote) throw { status: 400, message: 'A review note is required when rejecting an event' };
      event.status = 'rejected';
    }
    else if (action === 'note') {
      if (!cleanNote) throw { status: 400, message: 'Review note is required' };
    }
    else throw { status: 400, message: 'Invalid action' };
    if (cleanNote) event.reviewNotes.push({ adminId: auth.id, note: cleanNote });
    
    await event.save();
    const auditAction = action === 'approve' ? 'approveEvent' : action === 'reject' ? 'rejectEvent' : 'reviewEvent';
    await audit(req,auth.id,auditAction,'Event',event._id,{title:event.title,note:cleanNote});
    res.status(200).json({ success: true, data: event, message: action === 'note' ? 'Review note sent to organizer' : 'Event review updated' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
