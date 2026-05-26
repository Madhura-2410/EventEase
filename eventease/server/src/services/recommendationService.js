import Event from '../models/Event.js';
import User from '../models/User.js';
import Recommendation from '../models/Recommendation.js';
import Booking from '../models/Booking.js';

export const getTrendingEvents = async (limit = 8) => {
  return Event.find({ status: 'published', date: { $gte: new Date() } })
    .sort({ trendingScore: -1, bookingsCount: -1, views: -1 })
    .limit(limit)
    .populate('organizer', 'name');
};

export const getRecommendationsForUser = async (userId, limit = 8) => {
  const user = await User.findById(userId);
  const interests = user?.interests || [];
  const historyIds = (user?.browsingHistory || []).map((h) => h.eventId).filter(Boolean);

  const booked = await Booking.find({ user: userId }).distinct('event');
  const bookedCategories = await Event.find({ _id: { $in: booked } }).distinct('category');

  const pipeline = [
    {
      $match: {
        status: 'published',
        date: { $gte: new Date() },
        _id: { $nin: booked },
      },
    },
    {
      $addFields: {
        score: {
          $add: [
            { $cond: [{ $in: ['$category', interests] }, 10, 0] },
            { $cond: [{ $in: ['$category', bookedCategories] }, 8, 0] },
            { $cond: [{ $in: ['$_id', historyIds] }, 5, 0] },
            { $multiply: ['$bookingsCount', 0.1] },
            { $multiply: ['$trendingScore', 0.5] },
          ],
        },
      },
    },
    { $sort: { score: -1 } },
    { $limit: limit },
  ];

  const events = await Event.aggregate(pipeline);

  for (const ev of events) {
    await Recommendation.findOneAndUpdate(
      { user: userId, event: ev._id },
      { score: ev.score, reason: 'interest_and_history' },
      { upsert: true }
    );
  }

  return events;
};

export const trackBrowsing = async (userId, eventId) => {
  await User.findByIdAndUpdate(userId, {
    $pull: { browsingHistory: { eventId } },
  });
  await User.findByIdAndUpdate(userId, {
    $push: {
      browsingHistory: {
        $each: [{ eventId, viewedAt: new Date() }],
        $position: 0,
        $slice: 20,
      },
    },
  });
  await Event.findByIdAndUpdate(eventId, { $inc: { views: 1, trendingScore: 0.5 } });
};
