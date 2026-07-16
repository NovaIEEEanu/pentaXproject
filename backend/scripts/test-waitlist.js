require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const service = require('../services/registrationService');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const organizerId = new mongoose.Types.ObjectId();
  const students = [new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId(), new mongoose.Types.ObjectId()];
  let event;
  try {
    event = await Event.create({ title: '__WAITLIST_TEST__', description: 'temporary integration test', date: new Date(Date.now()+86400000), location: 'test', capacity: 1, category: 'other', status: 'approved', organizerId });
    const first = await service.registerStudent(event._id, students[0]);
    const second = await service.registerStudent(event._id, students[1]);
    await service.registerStudent(event._id, students[2]);
    const secondView = (await service.getStudentRegistrations(students[1]))[0];
    const thirdView = (await service.getStudentRegistrations(students[2]))[0];
    if (first.status !== 'registered' || second.status !== 'waitlisted' || secondView.waitlistPosition !== 1 || thirdView.waitlistPosition !== 2) throw new Error('Queue ordering failed');
    await service.cancelRegistration(first._id, String(students[0]));
    const offered = await Registration.findById(second._id);
    if (offered.status !== 'offered' || !offered.offerExpiresAt) throw new Error('Seat offer failed');
    await service.confirmOfferedSeat(second._id, String(students[1]));
    const confirmed = await Registration.findById(second._id);
    if (confirmed.status !== 'registered' || !confirmed.confirmedAt) throw new Error('Seat confirmation failed');
    await service.cancelRegistration(second._id, String(students[1]));
    const thirdOffer = await Registration.findOne({ eventId: event._id, studentId: students[2] });
    thirdOffer.offerExpiresAt = new Date(Date.now() - 1000); await thirdOffer.save();
    await service.processExpiredOffers(event._id);
    const expired = await Registration.findById(thirdOffer._id);
    if (expired.status !== 'expired') throw new Error('Offer expiry failed');
    console.log('WAITLIST_INTEGRATION_TEST=PASS');
  } finally {
    if (event) await Registration.deleteMany({ eventId: event._id });
    if (event) await Event.deleteOne({ _id: event._id });
    await mongoose.disconnect();
  }
})().catch(error => { console.error(error.message); process.exit(1); });
