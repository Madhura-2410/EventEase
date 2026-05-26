import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    qrCode: { type: String, required: true, unique: true },
    qrData: { type: String, required: true },
    seats: [{ row: String, number: Number, zone: String }],
    validated: { type: Boolean, default: false },
    validatedAt: Date,
    scanAttempts: { type: Number, default: 0 },
    invalidScans: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Ticket', ticketSchema);
