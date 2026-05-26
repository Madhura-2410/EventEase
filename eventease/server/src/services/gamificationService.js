import User from '../models/User.js';
import Reward from '../models/Reward.js';

const BADGES = [
  { name: 'First Booking', points: 50, check: (u) => u.rewards?.points >= 50 },
  { name: 'Event Explorer', points: 200, check: (u) => u.rewards?.points >= 200 },
  { name: 'VIP Member', points: 500, check: (u) => u.rewards?.points >= 500 },
];

export const awardPoints = async (userId, action, points, description) => {
  await Reward.create({ user: userId, action, points, description });
  const user = await User.findById(userId);
  user.rewards.points += points;
  user.rewards.level = Math.floor(user.rewards.points / 100) + 1;

  for (const badge of BADGES) {
    if (badge.check(user) && !user.rewards.badges.some((b) => b.name === badge.name)) {
      user.rewards.badges.push({ name: badge.name, earnedAt: new Date() });
    }
  }
  await user.save();
  return user.rewards;
};

export const getLeaderboard = async (limit = 10) => {
  return User.find()
    .select('name rewards.points rewards.level rewards.badges')
    .sort({ 'rewards.points': -1 })
    .limit(limit);
};
