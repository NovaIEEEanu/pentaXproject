const jwt = require('jsonwebtoken');
module.exports = function generateToken(id, role, sessionVersion = 0) {
  return jwt.sign({ id, role, sessionVersion }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}
