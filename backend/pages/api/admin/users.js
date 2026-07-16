const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const User = require('../../../models/User');
const cors = require('../../../middleware/cors');
const audit = require('../../../utils/audit');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  try {
    await connectDB();
    const auth = await verifyToken(req);
    if (auth.role !== 'admin') throw { status: 403, message: 'Admin only' };

    if (req.method === 'GET') {
      const users = await User.find({}, '-password').sort({ createdAt: -1 }).lean();
      return res.status(200).json({ success: true, data: users });
    }

    if (req.method === 'PATCH') {
      const { userId, role, action, note } = req.body || {};
      if (!userId) return res.status(400).json({ success: false, message: 'User ID is required' });
      if (['disableAccount','enableAccount','deleteAccount'].includes(action)) {
        if (userId === auth.id) return res.status(400).json({success:false,message:'You cannot modify your own account'});
        const user=await User.findById(userId).select('+sessionVersion');if(!user)return res.status(404).json({success:false,message:'User not found'});
        if(action==='disableAccount'){user.isActive=false;user.sessionVersion+=1}
        if(action==='enableAccount')user.isActive=true;
        if(action==='deleteAccount'){user.isActive=false;user.deletedAt=new Date();user.sessionVersion+=1;user.name='Deleted User';user.email=`deleted-${user._id}@deleted.invalid`;user.universityId=undefined}
        await user.save();await audit(req,auth.id,action,'User',userId,{reason:String(note||'')});return res.status(200).json({success:true,data:user,message:'Account updated'});
      }
      if (['approveOrganizer', 'rejectOrganizer', 'messageOrganizer'].includes(action)) {
        const user = await User.findById(userId);
        if (!user || user.role !== 'organizer') return res.status(404).json({ success: false, message: 'Organizer not found' });
        if ((action === 'rejectOrganizer' || action === 'messageOrganizer') && !String(note || '').trim()) {
          return res.status(400).json({ success: false, message: 'A note is required' });
        }
        if (action === 'approveOrganizer') user.organizerStatus = 'approved';
        if (action === 'rejectOrganizer') user.organizerStatus = 'rejected';
        if (String(note || '').trim()) user.applicationMessages.push({ senderId: auth.id, senderRole: 'admin', message: String(note).trim() });
        await user.save();
        await audit(req,auth.id,action,'User',userId,{note:String(note||'')});
        return res.status(200).json({ success: true, data: user, message: 'Organizer application updated' });
      }
      if (!['student', 'organizer', 'admin'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Invalid role' });
      }
      if (userId === auth.id) {
        return res.status(400).json({ success: false, message: 'You cannot change your own role' });
      }

      const user = await User.findByIdAndUpdate(userId, { role }, { new: true, runValidators: true });
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      await audit(req,auth.id,'changeRole','User',userId,{role});
      return res.status(200).json({ success: true, data: user, message: 'User role updated' });
    }

    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
