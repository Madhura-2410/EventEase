import mongoose from 'mongoose';

const rewardSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true },
    points: { type: Number, required: true },
    description: String,
  },
  { timestamps: true }
);

export default mongoose.model('Reward', rewardSchema);
