import { asyncHandler } from '../utils/errorHandler.js';
import { getTrendingEvents, getRecommendationsForUser } from '../services/recommendationService.js';

export const getTrending = asyncHandler(async (req, res) => {
  const events = await getTrendingEvents(parseInt(req.query.limit) || 8);
  res.json({ success: true, events });
});

export const getRecommendations = asyncHandler(async (req, res) => {
  const events = await getRecommendationsForUser(req.user._id);
  res.json({ success: true, events });
});
