const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const User = require('../../../models/User');
const cors = require('../../../middleware/cors');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (!['GET', 'PUT', 'PATCH'].includes(req.method)) return res.status(405).json({ success: false, message: 'Method not allowed' });
  try {
    await connectDB();
    const userData = await verifyToken(req);
    if (req.method === 'GET') {
      const user = await User.findById(userData.id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      return res.status(200).json({ success: true, data: user, message: 'Current user' });
    }

    const { name, email, bio, interests, universityId, experience } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'Name is required' });
    if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) return res.status(400).json({ success: false, message: 'A valid email is required' });
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = await User.findOne({ email: normalizedEmail, _id: { $ne: userData.id } });
    if (duplicate) return res.status(409).json({ success: false, message: 'Email already in use' });

    const currentUser = await User.findById(userData.id).select('role universityId');
    const normalizedUniversityId = currentUser?.role === 'student' ? String(universityId || '').trim() : undefined;
    if (currentUser?.role === 'student' && !normalizedUniversityId) {
      return res.status(400).json({ success: false, message: 'University ID is required for students' });
    }
    if (normalizedUniversityId) {
      const duplicateUniversityId = await User.findOne({ universityId: normalizedUniversityId, _id: { $ne: userData.id } });
      if (duplicateUniversityId) return res.status(409).json({ success: false, message: 'University ID already in use' });
    }

    const cleanInterests = Array.isArray(interests)
      ? [...new Set(interests.map(item => String(item).trim()).filter(Boolean))].slice(0, 10)
      : [];
    const user = await User.findByIdAndUpdate(userData.id, {
      name: name.trim(), email: normalizedEmail, bio: String(bio || '').trim(), interests: cleanInterests,
      experience: String(experience || '').trim(),
      ...(currentUser.role === 'student' ? { universityId: normalizedUniversityId } : {})
    }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, data: user, message: 'Profile updated' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
