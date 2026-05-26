import User from '../models/User.js';
import Event from '../models/Event.js';
import { generateSeats } from '../utils/seatGenerator.js';
import { SAMPLE_EVENTS, BUDGET_EVENTS, INDIA_EVENTS, ORGANIZER_PROFILES } from '../data/sampleEvents.js';
import { inferRegion } from '../utils/regionUtils.js';

const createEventDoc = async (ev, organizerId, organizerName) => {
  const { seats, zones } = generateSeats(6, 8);
  zones.forEach((z) => {
    seats.filter((s) => s.zone === z.name).forEach((s) => {
      s.price = Math.round(ev.basePrice * z.multiplier * 100) / 100;
    });
  });
  const date = new Date(Date.now() + (ev.daysFromNow || 14) * 24 * 60 * 60 * 1000);
  return Event.create({
    title: ev.title,
    description: ev.description || `Hosted by ${organizerName}. An unforgettable ${ev.category} experience.`,
    category: ev.category,
    venue: ev.venue,
    location: ev.location,
    date,
    basePrice: ev.basePrice,
    currentPrice: ev.basePrice,
    organizer: organizerId,
    seats,
    zones,
    capacity: seats.length,
    image: ev.image,
    tags: ev.tags || [ev.category, ev.budget ? 'budget' : 'featured'],
    eventType: ev.eventType || 'In-Person',
    avgRating: ev.avgRating ?? 4 + Math.random() * 0.8,
    region: ev.region || inferRegion(ev.location),
    bookingsCount: ev.bookingsCount ?? Math.floor(Math.random() * 30),
    trendingScore: Math.random() * 15 + 5,
    views: Math.floor(Math.random() * 500),
  });
};

export const ensureUsers = async () => {
  const defaults = [
    { name: 'Admin User', email: 'admin@eventease.com', password: 'admin123', role: 'admin' },
    { name: 'Event Organizer', email: 'organizer@eventease.com', password: 'organizer123', role: 'organizer' },
    { name: 'John Doe', email: 'user@eventease.com', password: 'user1234', role: 'user', interests: ['Music', 'Tech', 'Gaming'] },
    { name: 'Demo Admin', email: 'admin@gmail.com', password: 'admin123', role: 'admin' },
    { name: 'Demo Organizer', email: 'organizer@gmail.com', password: 'organizer123', role: 'organizer' },
    { name: 'Demo User', email: 'user@gmail.com', password: 'user1234', role: 'user', interests: ['Music', 'Tech', 'Gaming'] },
  ];
  const allUsers = [
    ...defaults,
    { name: 'Guest User', email: 'guest@eventease.com', password: 'guest123456', role: 'user' },
  ];
  for (const u of allUsers) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) await User.create(u);
  }
  for (const o of ORGANIZER_PROFILES) {
    const exists = await User.findOne({ email: o.email });
    if (!exists) {
      await User.create({ ...o, password: 'organizer123', role: 'organizer' });
    }
  }
};

const seedMissingEvents = async (list) => {
  const organizers = await User.find({ role: 'organizer' });
  const primary = organizers[0] || (await User.findOne({ email: 'organizer@eventease.com' }));
  const existingTitles = new Set((await Event.find().select('title')).map((e) => e.title));
  let added = 0;
  for (let i = 0; i < list.length; i++) {
    const ev = list[i];
    if (existingTitles.has(ev.title)) continue;
    const org = organizers[i % organizers.length] || primary;
    await createEventDoc(ev, org._id, org.name);
    added++;
  }
  return added;
};

export const autoSeedIfEmpty = async () => {
  await ensureUsers();
  const count = await Event.countDocuments();
  const MIN_EVENTS = 40;

  if (count < MIN_EVENTS) {
    console.log('Seeding demo events...');
    await seedMissingEvents(SAMPLE_EVENTS);
  }

  const budgetAdded = await seedMissingEvents(BUDGET_EVENTS);
  if (budgetAdded > 0) console.log(`Added ${budgetAdded} budget-friendly events`);

  const indiaAdded = await seedMissingEvents(INDIA_EVENTS);
  if (indiaAdded > 0) console.log(`Added ${indiaAdded} India-region events`);

  const missingRegion = await Event.find({ $or: [{ region: { $exists: false } }, { region: null }] });
  for (const ev of missingRegion) {
    ev.region = inferRegion(ev.location);
    await ev.save();
  }

  console.log(`Demo events ready (${await Event.countDocuments()} total)`);
};
