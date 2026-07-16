const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['registered','cancelled','waitlisted','offered','expired'], default: 'registered' },
  waitlistedAt: { type: Date, default: null },
  offerExpiresAt: { type: Date, default: null },
  confirmedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

registrationSchema.index({ eventId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
