import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import Booking from '../models/Booking.js';
import Ticket from '../models/Ticket.js';
import Event from '../models/Event.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { checkDuplicateBooking } from '../services/fraudService.js';
import { awardPoints } from '../services/gamificationService.js';
import { calculateDynamicPrice } from '../services/pricingService.js';

export const createBooking = asyncHandler(async (req, res) => {
  const { eventId, seats: selectedSeats, paymentMethod, promoCode, paymentId } = req.body;
  const PROMOS = { EVENTEASE10: 0.1, WELCOME20: 0.2, STUDENT15: 0.15 };
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found', 404);

  const fraud = await checkDuplicateBooking(req.user._id, eventId);
  if (fraud.flagged && process.env.NODE_ENV === 'production') {
    throw new AppError('Duplicate booking detected', 400);
  }

  await calculateDynamicPrice(eventId);
  const refreshed = await Event.findById(eventId);

  let total = 0;
  const bookedSeats = [];
  for (const sel of selectedSeats) {
    const seat = refreshed.seats.find(
      (s) =>
        s.row === sel.row &&
        s.number === sel.number &&
        (s.status === 'available' ||
          (s.status === 'locked' && String(s.lockedBy) === String(req.user._id)))
    );
    if (!seat) throw new AppError(`Seat ${sel.row}${sel.number} unavailable`, 400);
    const zone = refreshed.zones.find((z) => z.name === seat.zone);
    const price = Math.round(refreshed.currentPrice * (zone?.multiplier || 1) * 100) / 100;
    seat.status = 'booked';
    bookedSeats.push({ row: seat.row, number: seat.number, zone: seat.zone, price });
    total += price;
  }

  if (promoCode && PROMOS[promoCode]) {
    total = Math.round(total * (1 - PROMOS[promoCode]) * 100) / 100;
  }

  refreshed.bookingsCount += 1;
  refreshed.trendingScore += 2;
  await refreshed.save();

  const booking = await Booking.create({
    user: req.user._id,
    event: eventId,
    seats: bookedSeats,
    totalAmount: total,
    status: 'confirmed',
    fraudFlag: false,
    paymentMethod: paymentMethod || 'upi',
    promoCode: promoCode || undefined,
    paymentId: paymentId || `pay_${Date.now()}`,
  });

  const qrId = uuidv4();
  const qrData = JSON.stringify({ ticketId: qrId, bookingId: booking._id, eventId, userId: req.user._id });
  const qrCode = await QRCode.toDataURL(qrData);

  const ticket = await Ticket.create({
    booking: booking._id,
    user: req.user._id,
    event: eventId,
    qrCode: qrId,
    qrData,
    seats: bookedSeats,
  });

  await awardPoints(req.user._id, 'booking', 50, 'Completed event booking');

  const io = req.app.get('io');
  if (io) {
    io.to(`event:${eventId}`).emit('liveBooking', {
      eventId,
      bookingsCount: refreshed.bookingsCount,
      seats: bookedSeats,
    });
    io.emit('analyticsUpdate', { type: 'booking', eventId, total });
  }

  res.status(201).json({ success: true, booking, ticket: { ...ticket.toObject(), qrImage: qrCode } });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('event', 'title date venue image location')
    .sort({ createdAt: -1 });
  res.json({ success: true, bookings });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('event')
    .populate('user', 'name email');
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Forbidden', 403);
  }
  const ticket = await Ticket.findOne({ booking: booking._id });
  let qrImage = null;
  if (ticket) qrImage = await QRCode.toDataURL(ticket.qrData);
  res.json({ success: true, booking, ticket: ticket ? { ...ticket.toObject(), qrImage } : null });
});

export const validateTicket = asyncHandler(async (req, res) => {
  const { qrCode } = req.body;
  const ticket = await Ticket.findOne({ qrCode });
  const { validateQRScan } = await import('../services/fraudService.js');
  const result = await validateQRScan(qrCode, ticket);
  res.json({ success: result.valid, ...result, ticket });
});
