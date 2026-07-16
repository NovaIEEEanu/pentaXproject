const connectDB = require('../../../lib/db');
const { registerUser } = require('../../../services/authService');
const cors = require('../../../middleware/cors');
const { validateRegisterInput } = require('../../../utils/validators');
const rateLimit = require('../../../middleware/rateLimit');
const { setSessionCookie } = require('../../../utils/cookies');

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (rateLimit(req,res,{key:'register',limit:5,windowMs:3600000})) return;
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await connectDB();
    const { name, email, password, role, universityId } = req.body;
    const validation = validateRegisterInput(req.body);
    if (!validation.valid) return res.status(400).json({ success: false, data: validation.errors, message: validation.errors[0] });
    const result = await registerUser({ name, email, password, role, universityId });
    setSessionCookie(res,result.token);delete result.token;
    res.status(201).json({ success: true, data: result, message: 'User created. Verify your university email.' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
  }
}
