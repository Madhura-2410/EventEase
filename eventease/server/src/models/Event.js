import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema({
  row: String,
  number: Number,
  zone: String,
  price: Number,
  status: { type: String, enum: ['available', 'locked', 'booked'], default: 'available' },
  lockedBy: String,
  lockExpires: Date,
});

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    venue: { type: String, required: true },
    location: { type: String, required: true },
    date: { type: Date, required: true, index: true },
    image: String,
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    capacity: { type: Number, default: 100 },
    basePrice: { type: Number, required: true },
    currentPrice: { type: Number },
    zones: [{ name: String, multiplier: Number, color: String }],
    seats: [seatSchema],
    tags: [String],
    status: { type: String, enum: ['draft', 'published', 'cancelled'], default: 'published' },
    bookingsCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    trendingScore: { type: Number, default: 0 },
    eventType: { type: String, enum: ['In-Person', 'Online', 'Hybrid'], default: 'In-Person' },
    avgRating: { type: Number, default: 4.2, min: 0, max: 5 },
    region: { type: String, enum: ['US', 'IN', 'EU', 'UK', 'GLOBAL'], default: 'GLOBAL', index: true },
  },
  { timestamps: true }
);

eventSchema.index({ title: 'text', description: 'text' });
eventSchema.index({ category: 1, date: 1 });

export default mongoose.model('Event', eventSchema);
