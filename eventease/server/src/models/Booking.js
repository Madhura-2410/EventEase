import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    seats: [{ row: String, number: Number, zone: String, price: Number }],
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'confirmed' },
    paymentId: String,
    paymentMethod: { type: String, enum: ['upi', 'card', 'netbanking', 'wallet'], default: 'upi' },
    promoCode: String,
    fraudFlag: { type: Boolean, default: false },
    fraudReason: String,
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, event: 1 });

export default mongoose.model('Booking', bookingSchema);
