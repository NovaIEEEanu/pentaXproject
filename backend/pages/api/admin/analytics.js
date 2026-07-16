const connectDB = require('../../../lib/db');
const { verifyToken } = require('../../../middleware/auth');
const User = require('../../../models/User');
const Event = require('../../../models/Event');
const Registration = require('../../../models/Registration');
const cors = require('../../../middleware/cors');

const monthKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
const dayKey = date => date.toISOString().slice(0, 10);

export default async function handler(req, res) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ success: false, message: 'Method not allowed' });
  try {
    await connectDB();
    const auth = await verifyToken(req);
    if (auth.role !== 'admin') throw { status: 403, message: 'Admin only' };

    const [users, events, registrations] = await Promise.all([
      User.find({}).select('role interests createdAt').lean(),
      Event.find({}).select('title category capacity status date createdAt').lean(),
      Registration.find({}).select('eventId status createdAt').lean()
    ]);
    const eventMap = new Map(events.map(event => [String(event._id), event]));
    const counts = { registered: 0, cancelled: 0, waitlisted: 0, offered: 0, expired: 0 };
    registrations.forEach(item => { if (counts[item.status] !== undefined) counts[item.status] += 1; });
    const totalRegistrations = registrations.length;
    const cancellationRate = totalRegistrations ? Math.round(counts.cancelled / totalRegistrations * 100) : 0;

    const byEvent = {};
    registrations.forEach(item => {
      const id = String(item.eventId);
      if (!byEvent[id]) byEvent[id] = { registered: 0, cancelled: 0, waitlisted: 0, offered: 0, expired: 0 };
      if (byEvent[id][item.status] !== undefined) byEvent[id][item.status] += 1;
    });
    const eventPerformance = events.map(event => {
      const count = byEvent[String(event._id)] || { registered: 0, cancelled: 0, waitlisted: 0, offered: 0, expired: 0 };
      return { id: event._id, title: event.title, category: event.category, capacity: event.capacity, ...count,
        fillRate: event.capacity ? Math.min(100, Math.round((count.registered + count.offered) / event.capacity * 100)) : 0 };
    }).sort((a, b) => b.registered - a.registered);
    const averageFillRate = eventPerformance.length ? Math.round(eventPerformance.reduce((sum, item) => sum + item.fillRate, 0) / eventPerformance.length) : 0;

    const categoryMap = {};
    eventPerformance.forEach(item => { if (!categoryMap[item.category]) categoryMap[item.category] = { events: 0, registrations: 0 }; categoryMap[item.category].events += 1; categoryMap[item.category].registrations += item.registered; });
    const categories = Object.entries(categoryMap).map(([name, value]) => ({ name, ...value })).sort((a, b) => b.registrations - a.registrations);
    const interestMap = {};
    users.forEach(user => (user.interests || []).forEach(interest => { const key = interest.trim().toLowerCase(); if (key) interestMap[key] = (interestMap[key] || 0) + 1; }));
    const interests = Object.entries(interestMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 10);

    const months = [];
    for (let offset = 5; offset >= 0; offset--) { const date = new Date(); date.setDate(1); date.setMonth(date.getMonth() - offset); months.push(monthKey(date)); }
    const userGrowth = months.map(month => ({ label: month, count: users.filter(user => monthKey(new Date(user.createdAt)) === month).length }));
    const days = [];
    for (let offset = 29; offset >= 0; offset--) { const date = new Date(); date.setDate(date.getDate() - offset); days.push(dayKey(date)); }
    const registrationTimeline = days.map(day => ({ label: day, count: registrations.filter(item => dayKey(new Date(item.createdAt)) === day).length }));
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const activityDays = dayNames.map((name, index) => ({ name, count: registrations.filter(item => new Date(item.createdAt).getDay() === index).length }));
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

    return res.status(200).json({ success: true, data: {
      summary: { totalUsers: users.length, newUsers30d: users.filter(user => new Date(user.createdAt) >= thirtyDaysAgo).length,
        totalEvents: events.length, approvedEvents: events.filter(event => event.status === 'approved').length,
        totalRegistrations, activeRegistrations: counts.registered + counts.offered, cancellations: counts.cancelled, waitlisted: counts.waitlisted,
        cancellationRate, averageFillRate, attendance: null, noShowRate: null, ratings: null },
      categories, interests, userGrowth, registrationTimeline, activityDays, topEvents: eventPerformance.slice(0, 7)
    }});
  } catch (err) { return res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' }); }
}
