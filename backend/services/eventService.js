const Event = require('../models/Event');
const Registration = require('../models/Registration');

async function createEvent(organizerId, data) {
  data.organizerId = organizerId;
  data.status = 'pending';
  return Event.create(data);
}

async function getEventById(eventId) {
  const event = await Event.findById(eventId);
  if (!event) throw { status: 404, message: 'Event not found' };
  const registeredCount = await Registration.countDocuments({ eventId, status: 'registered' });
  return { event, registeredCount };
}

module.exports = { createEvent, getEventById };
