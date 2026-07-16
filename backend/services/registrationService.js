const Registration = require('../models/Registration');
const Event = require('../models/Event');

const OFFER_HOURS = Number(process.env.WAITLIST_OFFER_HOURS || 24);

async function promoteNextWaitlisted(eventId) {
  const next = await Registration.findOneAndUpdate(
    { eventId, status: 'waitlisted' },
    { $set: { status: 'offered', offerExpiresAt: new Date(Date.now() + OFFER_HOURS * 3600000) } },
    { new: true, sort: { waitlistedAt: 1, createdAt: 1 } }
  );
  return next;
}

async function processExpiredOffers(eventId = null) {
  const filter = { status: 'offered', offerExpiresAt: { $lte: new Date() } };
  if (eventId) filter.eventId = eventId;
  const expired = await Registration.find(filter);
  const affectedEvents = new Set();
  for (const registration of expired) {
    registration.status = 'expired';
    registration.offerExpiresAt = null;
    await registration.save();
    affectedEvents.add(String(registration.eventId));
  }
  for (const id of affectedEvents) await promoteNextWaitlisted(id);
  return expired.length;
}

async function registerStudent(eventId, studentId) {
  await processExpiredOffers(eventId);
  const event = await Event.findById(eventId);
  if (!event) throw { status: 404, message: 'Event not found' };
  if (event.status !== 'approved') throw { status: 400, message: 'Event not open for registration' };
  const existing = await Registration.findOne({ eventId, studentId });
  if (existing && !['cancelled', 'expired'].includes(existing.status)) throw { status: 409, message: 'Already registered for this event' };
  const reservedCount = await Registration.countDocuments({ eventId, status: { $in: ['registered', 'offered'] } });
  const status = reservedCount >= event.capacity ? 'waitlisted' : 'registered';
  const registration = existing || new Registration({ eventId, studentId });
  registration.status = status;
  registration.waitlistedAt = status === 'waitlisted' ? new Date() : null;
  registration.offerExpiresAt = null;
  registration.confirmedAt = status === 'registered' ? new Date() : null;
  await registration.save();
  return registration;
}

async function cancelRegistration(registrationId, studentId) {
  await processExpiredOffers();
  const registration = await Registration.findById(registrationId);
  if (!registration) throw { status: 404, message: 'Registration not found' };
  if (registration.studentId.toString() !== studentId) throw { status: 403, message: 'Not authorized' };
  if (registration.status === 'cancelled') throw { status: 409, message: 'Registration is already cancelled' };
  const freesSeat = ['registered', 'offered'].includes(registration.status);
  registration.status = 'cancelled'; registration.offerExpiresAt = null;
  await registration.save();
  if (freesSeat) await promoteNextWaitlisted(registration.eventId);
  return registration;
}

async function confirmOfferedSeat(registrationId, studentId) {
  await processExpiredOffers();
  const registration = await Registration.findById(registrationId);
  if (!registration) throw { status: 404, message: 'Registration not found' };
  if (registration.studentId.toString() !== studentId) throw { status: 403, message: 'Not authorized' };
  if (registration.status !== 'offered') throw { status: 409, message: 'There is no active seat offer to confirm' };
  if (!registration.offerExpiresAt || registration.offerExpiresAt <= new Date()) throw { status: 410, message: 'Seat offer has expired' };
  registration.status = 'registered'; registration.confirmedAt = new Date(); registration.offerExpiresAt = null;
  await registration.save();
  return registration;
}

async function getStudentRegistrations(studentId) {
  await processExpiredOffers();
  const registrations = await Registration.find({ studentId, status: { $ne: 'cancelled' } }).populate('eventId').sort({ createdAt: -1 }).lean();
  const enriched = [];
  for (const registration of registrations) {
    let waitlistPosition = null; let availabilityProbability = null;
    if (registration.status === 'waitlisted') {
      const queue = await Registration.find({ eventId: registration.eventId._id, status: 'waitlisted' }).select('_id').sort({ waitlistedAt: 1, createdAt: 1 }).lean();
      waitlistPosition = Math.max(1, queue.findIndex(item => String(item._id) === String(registration._id)) + 1);
      const [cancelled, history, active] = await Promise.all([
        Registration.countDocuments({ eventId: registration.eventId._id, status: 'cancelled' }),
        Registration.countDocuments({ eventId: registration.eventId._id, status: { $in: ['registered','cancelled','expired'] } }),
        Registration.countDocuments({ eventId: registration.eventId._id, status: 'registered' })
      ]);
      const cancellationRate = history ? cancelled / history : 0.1;
      const expectedOpenings = Math.max(0.25, cancellationRate * Math.max(active, registration.eventId.capacity));
      availabilityProbability = Math.min(95, Math.max(5, Math.round((expectedOpenings / waitlistPosition) * 55)));
    }
    enriched.push({ ...registration, waitlistPosition, availabilityProbability });
  }
  return enriched;
}

module.exports = { registerStudent, cancelRegistration, confirmOfferedSeat, getStudentRegistrations, processExpiredOffers, promoteNextWaitlisted };
