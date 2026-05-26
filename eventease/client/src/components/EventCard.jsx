import { Link } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop';

export default function EventCard({ event }) {
  const { formatPrice } = useCurrency();
  const price = event.currentPrice || event.basePrice;
  const eventId = event._id || event.id;
  const linkId = eventId ? String(eventId) : null;
  const dateStr = new Date(event.date).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  if (!linkId) return null;

  return (
    <Link
      to={`/events/${linkId}`}
      className="group flex flex-col overflow-hidden rounded-2xl ee-card transition duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-lg"
    >
      <div className="relative overflow-hidden">
        <img
          src={event.image || FALLBACK_IMG}
          alt={event.title}
          onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
          className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur">
          {event.category}
        </span>
        {(event.tags?.includes('budget') || (event.currentPrice ?? event.basePrice) <= 25) && (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
            BUDGET
          </span>
        )}
        {event.bookingsCount > 50 && !(event.tags?.includes('budget')) && (
          <span className="absolute right-3 top-12 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-900">
            HOT
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold ee-text group-hover:text-[var(--ee-accent)]">{event.title}</h3>
        {event.description && (
          <p className="mt-1 line-clamp-2 text-xs ee-text-muted">{event.description}</p>
        )}
        <p className="mt-1 line-clamp-1 text-sm ee-text-muted">📍 {event.venue}</p>
        <p className="text-xs ee-text-muted">{event.location}</p>
        {event.avgRating != null && (
          <p className="mt-1 text-xs text-amber-500">★ {Number(event.avgRating).toFixed(1)}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold ee-success-text">{formatPrice(price)}</span>
          <span className="rounded-lg ee-surface-2 px-2 py-1 text-xs ee-text-muted">{dateStr}</span>
        </div>
      </div>
    </Link>
  );
}
