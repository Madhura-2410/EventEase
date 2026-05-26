import mongoose from 'mongoose';
import Event from '../models/Event.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { generateSeats } from '../utils/seatGenerator.js';
import { calculateDynamicPrice } from '../services/pricingService.js';
import { trackBrowsing } from '../services/recommendationService.js';

export const createEvent = asyncHandler(async (req, res) => {
  const { rows, cols, zones, basePrice, ...data } = req.body;
  const { seats, zones: z } = generateSeats(rows || 8, cols || 10, zones);
  const zoneMap = Object.fromEntries(z.map((zn) => [zn.name, zn.multiplier]));
  seats.forEach((s) => {
    s.price = Math.round(basePrice * (zoneMap[s.zone] || 1) * 100) / 100;
  });

  const event = await Event.create({
    ...data,
    basePrice,
    currentPrice: basePrice,
    organizer: req.user._id,
    seats,
    zones: z,
    capacity: seats.length,
  });
  res.status(201).json({ success: true, event });
});

export const getEvents = asyncHandler(async (req, res) => {
  const { search, category, sort = 'date' } = req.query;
  const filter = { status: 'published' };
  if (category) filter.category = category;

  let events;
  if (search) {
    events = await Event.find({ ...filter, $text: { $search: search } })
      .sort({ date: 1 })
      .populate('organizer', 'name email');
  } else {
    const sortMap = { date: { date: 1 }, price: { currentPrice: 1 }, popular: { bookingsCount: -1 } };
    events = await Event.find(filter)
      .sort(sortMap[sort] || sortMap.date)
      .populate('organizer', 'name email');
  }
  res.json({ success: true, count: events.length, events });
});

export const getEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid event link', 400);
  }

  const event = await Event.findById(id).populate('organizer', 'name email');
  if (!event || event.status === 'cancelled') {
    throw new AppError('Event not found', 404);
  }
  if (req.user?._id) await trackBrowsing(req.user._id, event._id);

  let pricing = null;
  try {
    pricing = await calculateDynamicPrice(event._id);
    if (pricing) {
      event.currentPrice = pricing.currentPrice;
    }
  } catch {
    pricing = {
      basePrice: event.basePrice,
      currentPrice: event.currentPrice || event.basePrice,
      multiplier: 1,
    };
  }

  res.json({ success: true, event, pricing });
});

export const updateEvent = asyncHandler(async (req, res) => {
  let event = await Event.findById(req.params.id);
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Forbidden', 403);
  }
  event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, event });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError('Event not found', 404);
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Forbidden', 403);
  }
  await event.deleteOne();
  res.json({ success: true, message: 'Event deleted' });
});

export const getOrganizerDashboard = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user._id });
  const stats = {
    totalEvents: events.length,
    totalBookings: events.reduce((s, e) => s + (e.bookingsCount || 0), 0),
    totalViews: events.reduce((s, e) => s + (e.views || 0), 0),
    revenue: events.reduce((s, e) => s + (e.bookingsCount || 0) * (e.currentPrice || e.basePrice), 0),
  };
  res.json({ success: true, events, stats });
});
