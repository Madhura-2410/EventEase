import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 2000 },
    reviewType: {
      type: String,
      enum: ['booking_experience', 'event_experience'],
      required: true,
    },
    tags: [{ type: String }],
    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'], default: 'neutral' },
  },
  { timestamps: true }
);

feedbackSchema.index({ event: 1 });

export default mongoose.model('Feedback', feedbackSchema);
