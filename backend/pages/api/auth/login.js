const connectDB = require('../../../lib/db');
const { loginUser } = require('../../../services/authService');
const cors = require('../../../middleware/cors');
const rateLimit = require('../../../middleware/rateLimit');
const { setSessionCookie } = require('../../../utils/cookies');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (rateLimit(req,res,{key:'login',limit:8,windowMs:15*60000})) return;
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await connectDB();
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });
    const result = await loginUser({ email, password });
    setSessionCookie(res,result.token);delete result.token;
    res.status(200).json({ success: true, data: result, message: 'Logged in' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
