import mongoose from 'mongoose';
import Feedback from '../models/Feedback.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';
import { analyzeSentiment } from '../services/sentimentService.js';
import { getGuestUserId } from '../utils/guestUser.js';

const VALID_TAGS = [
  'smooth_booking', 'payment_issues', 'seat_selection', 'customer_support',
  'great_performance', 'venue_quality', 'value_for_money', 'organization',
  'food_amenities', 'would_recommend',
];

export const createFeedback = asyncHandler(async (req, res) => {
  const { eventId, rating, comment, reviewType, tags } = req.body;

  if (!['booking_experience', 'event_experience'].includes(reviewType)) {
    throw new AppError('Invalid review type', 400);
  }
  if (!rating || rating < 1 || rating > 5) throw new AppError('Rating must be 1-5', 400);
  if (!comment?.trim()) throw new AppError('Comment is required', 400);

  const cleanTags = (tags || []).filter((t) => VALID_TAGS.includes(t));

  const userId = req.user?._id || (await getGuestUserId());
  const sentiment = analyzeSentiment(comment);
  const feedback = await Feedback.create({
    user: userId,
    event: eventId,
    rating: Math.round(rating),
    comment: comment.trim(),
    reviewType,
    tags: cleanTags,
    sentiment,
  });
  res.status(201).json({ success: true, feedback });
});

export const getEventFeedback = asyncHandler(async (req, res) => {
  const feedbacks = await Feedback.find({ event: req.params.eventId })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  const eventOid = new mongoose.Types.ObjectId(req.params.eventId);
  const analytics = await Feedback.aggregate([
    { $match: { event: eventOid } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        positive: { $sum: { $cond: [{ $eq: ['$sentiment', 'positive'] }, 1, 0] } },
        neutral: { $sum: { $cond: [{ $eq: ['$sentiment', 'neutral'] }, 1, 0] } },
        negative: { $sum: { $cond: [{ $eq: ['$sentiment', 'negative'] }, 1, 0] } },
        bookingReviews: { $sum: { $cond: [{ $eq: ['$reviewType', 'booking_experience'] }, 1, 0] } },
        eventReviews: { $sum: { $cond: [{ $eq: ['$reviewType', 'event_experience'] }, 1, 0] } },
        count: { $sum: 1 },
      },
    },
  ]);

  res.json({ success: true, feedbacks, analytics: analytics[0] || {}, validTags: VALID_TAGS });
});
