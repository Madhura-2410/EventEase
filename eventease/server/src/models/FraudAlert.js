import mongoose from 'mongoose';

const fraudAlertSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['duplicate_booking', 'fake_qr', 'suspicious_activity'], required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket' },
    details: String,
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('FraudAlert', fraudAlertSchema);
