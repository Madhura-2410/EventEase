import Booking from '../models/Booking.js';
import Event from '../models/Event.js';

export const calculateDynamicPrice = async (eventId) => {
  const event = await Event.findById(eventId);
  if (!event) return null;

  const capacity = event.capacity || 100;
  const booked = event.bookingsCount || 0;
  const demandRatio = booked / capacity;

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentBookings = await Booking.countDocuments({
    event: eventId,
    createdAt: { $gte: thirtyDaysAgo },
    status: 'confirmed',
  });

  let multiplier = 1;
  if (demandRatio > 0.8) multiplier += 0.25;
  else if (demandRatio > 0.5) multiplier += 0.15;
  else if (demandRatio < 0.2) multiplier -= 0.1;

  if (recentBookings > 50) multiplier += 0.1;
  if (recentBookings < 5) multiplier -= 0.05;

  const daysUntil = (new Date(event.date) - new Date()) / (1000 * 60 * 60 * 24);
  if (daysUntil < 7 && daysUntil > 0) multiplier += 0.2;

  multiplier = Math.max(0.7, Math.min(1.5, multiplier));
  const currentPrice = Math.round(event.basePrice * multiplier * 100) / 100;

  event.currentPrice = currentPrice;
  await event.save();
  return { basePrice: event.basePrice, currentPrice, multiplier };
};
