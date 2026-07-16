const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { readCookie } = require('../utils/cookies');

async function verifyToken(req) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '') || readCookie(req);
  if (!token) throw { status: 401, message: 'No token provided' };
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('_id role emailVerified isActive deletedAt +sessionVersion');
    if (!user || !user.isActive || user.deletedAt || decoded.sessionVersion !== user.sessionVersion) throw new Error('Session invalid');
    return { id: user._id.toString(), role: user.role, emailVerified: user.emailVerified };
  } catch (err) {
    throw { status: 401, message: 'Invalid token' };
  }
}

module.exports = { verifyToken };
