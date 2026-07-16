require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Event = require('./models/Event');
const Registration = require('./models/Registration');

async function seed() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    console.log('✓ Cleared existing data');

    // Create users
    const student = await User.create({
      name: 'Ahmed Student',
      email: 'student@novax.com',
      password: 'password123',
      role: 'student'
    });
    console.log('✓ Created student:', student.email);

    const organizer = await User.create({
      name: 'Fatima Organizer',
      email: 'organizer@novax.com',
      password: 'password123',
      role: 'organizer'
    });
    console.log('✓ Created organizer:', organizer.email);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@novax.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('✓ Created admin:', admin.email);

    // Create events
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 86400000);
    const nextWeek = new Date(now.getTime() + 7 * 86400000);

    const event1 = await Event.create({
      title: 'Web Development Workshop',
      description: 'Learn modern web development with React and Node.js. This hands-on workshop covers everything from setup to deployment.',
      date: nextWeek,
      location: 'Building A, Room 101',
      capacity: 30,
      category: 'academic',
      status: 'approved',
      organizerId: organizer._id
    });
    console.log('✓ Created event 1 (approved):', event1.title);

    const event2 = await Event.create({
      title: 'Campus Sports Day',
      description: 'Annual sports day featuring football, basketball, and volleyball tournaments. All students welcome!',
      date: new Date(now.getTime() + 14 * 86400000),
      location: 'Sports Field',
      capacity: 100,
      category: 'sports',
      status: 'pending',
      organizerId: organizer._id
    });
    console.log('✓ Created event 2 (pending):', event2.title);

    const event3 = await Event.create({
      title: 'Career Fair 2024',
      description: 'Meet top companies and explore career opportunities. Bring your resume and meet recruiters!',
      date: new Date(now.getTime() + 21 * 86400000),
      location: 'Convention Center',
      capacity: 50,
      category: 'career',
      status: 'approved',
      organizerId: organizer._id
    });
    console.log('✓ Created event 3 (approved):', event3.title);

    const event4 = await Event.create({
      title: 'Movie Night',
      description: 'Relax and watch a classic movie with your friends on the campus lawn.',
      date: new Date(now.getTime() + 10 * 86400000),
      location: 'Campus Lawn',
      capacity: 200,
      category: 'social',
      status: 'approved',
      organizerId: organizer._id
    });
    console.log('✓ Created event 4 (approved):', event4.title);

    const event5 = await Event.create({
      title: 'AI & Machine Learning Seminar',
      description: 'Expert session on the latest trends in AI and ML. Q&A session included.',
      date: new Date(now.getTime() + 5 * 86400000),
      location: 'Tech Hub, Room 301',
      capacity: 40,
      category: 'academic',
      status: 'approved',
      organizerId: organizer._id
    });
    console.log('✓ Created event 5 (approved):', event5.title);

    // Create registrations
    await Registration.create({
      eventId: event1._id,
      studentId: student._id,
      status: 'registered'
    });
    console.log('✓ Student registered for Web Dev Workshop');

    await Registration.create({
      eventId: event4._id,
      studentId: student._id,
      status: 'registered'
    });
    console.log('✓ Student registered for Movie Night');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('─────────────────────');
    console.log('Student:');
    console.log('  Email: student@novax.com');
    console.log('  Password: password123');
    console.log('\nOrganizer:');
    console.log('  Email: organizer@novax.com');
    console.log('  Password: password123');
    console.log('\nAdmin:');
    console.log('  Email: admin@novax.com');
    console.log('  Password: password123');
    console.log('─────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
