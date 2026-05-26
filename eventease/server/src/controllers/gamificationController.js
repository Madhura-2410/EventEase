import { asyncHandler } from '../utils/errorHandler.js';
import { getLeaderboard } from '../services/gamificationService.js';
import User from '../models/User.js';
import Reward from '../models/Reward.js';

export const getLeaderboardData = asyncHandler(async (req, res) => {
  const leaders = await getLeaderboard(10);
  res.json({ success: true, leaders });
});

export const getMyRewards = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const history = await Reward.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
  res.json({ success: true, rewards: user.rewards, history });
});
