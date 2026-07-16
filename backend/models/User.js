const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  universityId: { type: String, unique: true, sparse: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student','organizer','admin'], required: true },
  emailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String, select: false },
  emailVerificationExpires: { type: Date, select: false },
  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },
  isActive: { type: Boolean, default: true },
  deletedAt: { type: Date, default: null },
  sessionVersion: { type: Number, default: 0, select: false },
  bio: { type: String, default: '', maxlength: 500 },
  interests: [{ type: String, trim: true, maxlength: 50 }],
  experience: { type: String, default: '', maxlength: 1500 },
  organizerStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: undefined },
  applicationMessages: [{
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderRole: { type: String, enum: ['organizer', 'admin'], required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
}

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
