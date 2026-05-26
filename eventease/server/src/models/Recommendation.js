import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    score: { type: Number, default: 0 },
    reason: String,
  },
  { timestamps: true }
);

export default mongoose.model('Recommendation', recommendationSchema);
