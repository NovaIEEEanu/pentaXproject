const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const { sendMail } = require('./mailService');

async function registerUser({ name, email, password, role, universityId }) {
  const normalizedEmail = email.trim().toLowerCase();
  const allowedDomains=(process.env.UNIVERSITY_EMAIL_DOMAINS||'novax.com,edu.jo').split(',').map(value=>value.trim().toLowerCase());
  const domain=normalizedEmail.split('@')[1]||'';
  if(!allowedDomains.some(allowed=>domain===allowed||domain.endsWith(`.${allowed}`))) throw {status:400,message:'Please use an approved university email address'};
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) throw { status: 409, message: 'Email already in use' };
  const normalizedUniversityId = role === 'student' ? String(universityId).trim() : undefined;
  if (normalizedUniversityId && await User.findOne({ universityId: normalizedUniversityId })) {
    throw { status: 409, message: 'University ID already in use' };
  }
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password, role, universityId: normalizedUniversityId,
    ...(role === 'organizer' ? { organizerStatus: 'pending' } : {}) });
  const verificationToken=crypto.randomBytes(32).toString('hex');
  user.emailVerificationToken=crypto.createHash('sha256').update(verificationToken).digest('hex');user.emailVerificationExpires=new Date(Date.now()+24*3600000);await user.save();
  const token = generateToken(user._id, user.role, user.sessionVersion);
  const verifyUrl=`${process.env.FRONTEND_URL||'http://localhost:3000'}/verify-email?token=${verificationToken}`;
  await sendMail({to:user.email,subject:'Verify your Penta university email',text:`Verify your email: ${verifyUrl}`});
  const safeUser = user.toObject();
  delete safeUser.password;
  return { user: safeUser, token };
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password +sessionVersion');
  if (!user) throw { status: 401, message: 'Invalid credentials' };
  if (!user.isActive || user.deletedAt) throw { status: 403, message: 'Account is disabled' };
  const ok = await user.comparePassword(password);
  if (!ok) throw { status: 401, message: 'Invalid credentials' };
  const token = generateToken(user._id, user.role, user.sessionVersion);
  const safeUser = user.toObject();
  delete safeUser.password;
  return { user: safeUser, token };
}

module.exports = { registerUser, loginUser };
