const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  location: { type: String, required: true },
  capacity: { type: Number, required: true, min: 1 },
  category: { type: String, enum: ['academic','social','sports','career','other'], default: 'other' },
  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  organizerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewNotes: [{
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    note: { type: String, required: true, trim: true, maxlength: 1000 },
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema);
