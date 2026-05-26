import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'organizer', 'admin'], default: 'user' },
    avatar: String,
    interests: [{ type: String }],
    browsingHistory: [{ eventId: mongoose.Schema.Types.ObjectId, viewedAt: Date }],
    rewards: {
      points: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      badges: [{ name: String, earnedAt: Date }],
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

export default mongoose.model('User', userSchema);
