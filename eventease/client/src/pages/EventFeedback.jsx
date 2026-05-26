import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { queuePendingAction } from '../utils/offlineStorage';
import StarRating from '../components/StarRating';

const REVIEW_TYPES = [
  { id: 'booking_experience', label: 'Booking experience', hint: 'Payment, seat selection, checkout, support' },
  { id: 'event_experience', label: 'Event experience', hint: 'Performance, venue, atmosphere, content' },
];

const TAGS_BY_TYPE = {
  booking_experience: ['smooth_booking', 'payment_issues', 'seat_selection', 'customer_support', 'would_recommend'],
  event_experience: ['great_performance', 'venue_quality', 'value_for_money', 'organization', 'food_amenities', 'would_recommend'],
};

const TAG_LABELS = {
  smooth_booking: 'Smooth booking',
  payment_issues: 'Payment issues',
  seat_selection: 'Seat selection',
  customer_support: 'Customer support',
  great_performance: 'Great performance',
  venue_quality: 'Venue quality',
  value_for_money: 'Value for money',
  organization: 'Organization',
  food_amenities: 'Food & amenities',
  would_recommend: 'Would recommend',
};

export default function EventFeedback({ eventId: propId }) {
  const { id } = useParams();
  const eventId = propId || id;
  const { user } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [form, setForm] = useState({
    rating: 0,
    comment: '',
    reviewType: 'event_experience',
    tags: [],
  });
  const [errors, setErrors] = useState({});

  const load = () =>
    api.get(`/feedback/event/${eventId}`).then((r) => {
      setFeedbacks(r.data.feedbacks);
      setAnalytics(r.data.analytics);
    });

  useEffect(() => {
    load();
  }, [eventId]);

  const toggleTag = (tag) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.rating) e.rating = 'Please select a star rating';
    if (!form.comment.trim()) e.comment = 'Please write a review';
    if (form.comment.trim().length < 10) e.comment = 'Review must be at least 10 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      eventId,
      rating: form.rating,
      comment: form.comment.trim(),
      reviewType: form.reviewType,
      tags: form.tags,
    };

    if (!navigator.onLine) {
      queuePendingAction({ type: 'feedback', data: payload });
      toast.success('Saved offline — will sync when online');
      return;
    }
    try {
      await api.post('/feedback', payload);
      toast.success('Review submitted');
      setForm({ rating: 0, comment: '', reviewType: form.reviewType, tags: [] });
      setErrors({});
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const availableTags = TAGS_BY_TYPE[form.reviewType] || [];

  return (
    <div className="mt-8 rounded-2xl ee-card p-6 transition-colors duration-300">
      <h2 className="text-2xl font-bold ee-text">Reviews & Feedback</h2>
      <p className="mt-1 text-sm ee-text-muted">Share feedback about your booking process or the event itself.</p>

      {analytics?.count > 0 && (
        <div className="mt-4 flex flex-wrap gap-4 rounded-xl ee-surface-2 p-4 text-sm ee-text">
          <span>Avg <strong className="text-amber-400">{analytics.avgRating?.toFixed(1)}</strong> ★</span>
          <span className="text-emerald-400">+{analytics.positive} positive</span>
          <span className="text-slate-400">~{analytics.neutral} neutral</span>
          <span className="text-red-400">-{analytics.negative} negative</span>
          <span className="text-indigo-300">{analytics.bookingReviews || 0} booking · {analytics.eventReviews || 0} event</span>
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border ee-border ee-surface-2 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium ee-text">What are you reviewing?</label>
            <div className="grid gap-3 sm:grid-cols-2">
              {REVIEW_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, reviewType: t.id, tags: [] })}
                  className={`rounded-xl border p-4 text-left transition ee-text ${
                    form.reviewType === t.id
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'ee-border ee-surface hover:border-indigo-500/40'
                  }`}
                >
                  <p className="font-medium">{t.label}</p>
                  <p className="mt-1 text-xs ee-text-muted">{t.hint}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium ee-text">Your rating</label>
            <StarRating value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
            {errors.rating && <p className="mt-1 text-xs text-red-400">{errors.rating}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium ee-text">Tags (optional)</label>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs transition ${
                    form.tags.includes(tag) ? 'bg-indigo-600 text-white' : 'ee-surface ee-text-muted hover:bg-indigo-500/10'
                  }`}
                >
                  {TAG_LABELS[tag] || tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium ee-text">Your review</label>
            <textarea
              value={form.comment}
              onChange={(e) => setForm((prev) => ({ ...prev, comment: e.target.value }))}
              placeholder={
                form.reviewType === 'booking_experience'
                  ? 'How was booking, payment, and seat selection?'
                  : 'How was the event itself — performances, venue, atmosphere?'
              }
              className="w-full resize-y rounded-xl border ee-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              rows={5}
              maxLength={2000}
              aria-label="Review comment"
            />
            {errors.comment && <p className="mt-1 text-xs text-red-400">{errors.comment}</p>}
            <p className="mt-1 text-right text-xs ee-text-muted">{form.comment.length}/2000</p>
          </div>

          <button type="submit" className="rounded-xl ee-btn-primary px-6 py-3 font-medium">
            Submit Review
          </button>
        </form>

      <div className="mt-8 space-y-4">
        {feedbacks.map((f) => (
          <div key={f._id} className="rounded-xl ee-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="font-medium">{f.user?.name}</span>
                <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-indigo-300">
                  {f.reviewType === 'booking_experience' ? 'Booking' : f.reviewType === 'event_experience' ? 'Event' : 'Review'}
                </span>
              </div>
              <span className={`text-xs capitalize ${f.sentiment === 'positive' ? 'text-emerald-400' : f.sentiment === 'negative' ? 'text-red-400' : 'text-slate-400'}`}>
                {f.sentiment}
              </span>
            </div>
            <div className="mt-2">
              <StarRating value={f.rating} readOnly size="sm" />
            </div>
            {f.tags?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {f.tags.map((t) => (
                  <span key={t} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                    {TAG_LABELS[t] || t}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-2 text-sm ee-text leading-relaxed">{f.comment}</p>
            <p className="mt-2 text-xs ee-text-subtle">{new Date(f.createdAt).toLocaleString()}</p>
          </div>
        ))}
        {!feedbacks.length && <p className="text-center ee-text-muted">No reviews yet. Be the first!</p>}
      </div>
    </div>
  );
}
