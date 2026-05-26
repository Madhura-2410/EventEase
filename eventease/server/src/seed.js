import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Event from './models/Event.js';
import { generateSeats } from './utils/seatGenerator.js';
import { connectDB } from './config/db.js';

const seed = async () => {
  await connectDB();
  await User.deleteMany({});
  await Event.deleteMany({});

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@eventease.com',
    password: 'admin123',
    role: 'admin',
    rewards: { points: 100, level: 2, badges: [] },
  });

  const organizer = await User.create({
    name: 'Event Organizer',
    email: 'organizer@eventease.com',
    password: 'organizer123',
    role: 'organizer',
  });

  const user = await User.create({
    name: 'John Doe',
    email: 'user@eventease.com',
    password: 'user1234',
    role: 'user',
    interests: ['Music', 'Tech'],
  });

  const categories = ['Music', 'Tech', 'Sports', 'Arts', 'Food'];
  const events = [
    { title: 'Summer Music Festival', category: 'Music', venue: 'Central Park Arena', location: 'New York', basePrice: 75 },
    { title: 'Tech Innovation Summit', category: 'Tech', venue: 'Convention Center', location: 'San Francisco', basePrice: 120 },
    { title: 'Championship Finals', category: 'Sports', venue: 'Stadium One', location: 'Chicago', basePrice: 95 },
    { title: 'Art Gallery Night', category: 'Arts', venue: 'Modern Art Museum', location: 'Los Angeles', basePrice: 45 },
    { title: 'Food & Wine Expo', category: 'Food', venue: 'Expo Hall', location: 'Miami', basePrice: 60 },
  ];

  for (const ev of events) {
    const { seats, zones } = generateSeats(6, 8);
    zones.forEach((z) => {
      seats.filter((s) => s.zone === z.name).forEach((s) => {
        s.price = Math.round(ev.basePrice * z.multiplier * 100) / 100;
      });
    });
    await Event.create({
      ...ev,
      description: `Experience an amazing ${ev.category.toLowerCase()} event at ${ev.venue}.`,
      date: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000 + 7 * 24 * 60 * 60 * 1000),
      organizer: organizer._id,
      seats,
      zones,
      capacity: seats.length,
      currentPrice: ev.basePrice,
      image: `https://picsum.photos/seed/${ev.title.replace(/\s/g, '')}/800/400`,
      tags: [ev.category, 'popular'],
      bookingsCount: Math.floor(Math.random() * 20),
      trendingScore: Math.random() * 10,
    });
  }

  console.log('Seed complete');
  console.log('Admin: admin@eventease.com / admin123');
  console.log('Organizer: organizer@eventease.com / organizer123');
  console.log('User: user@eventease.com / user1234');
  process.exit(0);
};

seed();
