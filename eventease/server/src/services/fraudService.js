import Booking from '../models/Booking.js';
import Ticket from '../models/Ticket.js';
import FraudAlert from '../models/FraudAlert.js';

export const checkDuplicateBooking = async (userId, eventId) => {
  const existing = await Booking.findOne({
    user: userId,
    event: eventId,
    status: 'confirmed',
  });
  if (existing) {
    await FraudAlert.create({
      type: 'duplicate_booking',
      user: userId,
      event: eventId,
      booking: existing._id,
      details: 'User attempted duplicate booking for same event',
    });
    return { flagged: true, reason: 'duplicate_booking' };
  }
  return { flagged: false };
};

export const validateQRScan = async (qrCode, ticket) => {
  if (!ticket) {
    await FraudAlert.create({
      type: 'fake_qr',
      details: `Invalid QR scan attempt: ${qrCode}`,
    });
    return { valid: false, reason: 'invalid_qr' };
  }

  ticket.scanAttempts += 1;
  if (ticket.validated) {
    ticket.invalidScans += 1;
    await ticket.save();
    if (ticket.invalidScans >= 2) {
      await FraudAlert.create({
        type: 'fake_qr',
        user: ticket.user,
        event: ticket.event,
        ticket: ticket._id,
        details: 'Multiple scans on already validated ticket',
      });
    }
    return { valid: false, reason: 'already_used' };
  }

  ticket.validated = true;
  ticket.validatedAt = new Date();
  await ticket.save();
  return { valid: true };
};

export const logSuspiciousActivity = async (userId, details) => {
  await FraudAlert.create({
    type: 'suspicious_activity',
    user: userId,
    details,
  });
};
