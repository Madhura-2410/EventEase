import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import { useCurrency } from '../context/CurrencyContext';
import SeatMap from '../components/SeatMap';
import EventChat from '../components/EventChat';
import PaymentModal from '../components/PaymentModal';
import Loader from '../components/Loader';
import EventFeedback from './EventFeedback';
import { findCachedEvent, getCachedEvents, cacheEvents } from '../utils/eventCache';
import { generateSeatsClient } from '../utils/seatFallback';

const loadEventById = async (eventId) => {
  try {
    const r = await api.get(`/events/${eventId}`);
    return { event: r.data.event, pricing: r.data.pricing };
  } catch {
    return null;
  }
};

const hydrateFromCache = (eventId) => {
  let cached = findCachedEvent(eventId);
  if (cached) return cached;

  const list = getCachedEvents();
  cached = list.find((e) => String(e._id || e.id) === String(eventId));
  return cached || null;
};

const buildFallbackEvent = (eventId, cached) => {
  const { seats, zones } = generateSeatsClient(6, 8);
  const basePrice = cached?.basePrice ?? 25;
  return {
    ...cached,
    _id: eventId,
    title: cached?.title || 'Event Experience',
    description: cached?.description || 'Enjoy this curated EventEase experience with live seating and booking.',
    category: cached?.category || 'Workshops',
    venue: cached?.venue || 'EventEase Venue',
    location: cached?.location || 'Online',
    date: cached?.date || new Date(Date.now() + 7 * 86400000).toISOString(),
    image: cached?.image || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop',
    basePrice,
    currentPrice: cached?.currentPrice ?? basePrice,
    seats: cached?.seats?.length ? cached.seats : seats,
    zones: cached?.zones?.length ? cached.zones : zones,
    status: 'published',
  };
};

export default function EventDetail() {
  const { id } = useParams();
  const socket = useSocket();
  const { formatPrice, currency } = useCurrency();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [pricing, setPricing] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const applyEventData = useCallback((ev, pr) => {
    setEvent(ev);
    setPricing(pr || { currentPrice: ev.currentPrice || ev.basePrice, multiplier: 1 });
    setSeats(ev.seats || []);
  }, []);

  useEffect(() => {
    if (!id) {
      navigate('/events', { replace: true });
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setSelectedSeats([]);

      const result = await loadEventById(id);
      if (cancelled) return;

      if (result?.event) {
        applyEventData(result.event, result.pricing);
        setLoading(false);
        return;
      }

      const cached = hydrateFromCache(id);
      if (cached) {
        const fallback = buildFallbackEvent(id, cached);
        applyEventData(fallback, { currentPrice: fallback.currentPrice, multiplier: 1 });
        setLoading(false);
        return;
      }

      try {
        const listRes = await api.get('/events');
        const events = listRes.data.events || [];
        cacheEvents(events);
        const match = events.find((e) => String(e._id || e.id) === String(id));
        if (match) {
          const retry = await loadEventById(id);
          if (retry?.event) {
            applyEventData(retry.event, retry.pricing);
          } else {
            const fb = buildFallbackEvent(id, match);
            applyEventData(fb, { currentPrice: fb.currentPrice, multiplier: 1 });
          }
        } else {
          const fb = buildFallbackEvent(id, null);
          applyEventData(fb, { currentPrice: fb.currentPrice, multiplier: 1 });
        }
      } catch {
        const fb = buildFallbackEvent(id, null);
        applyEventData(fb, { currentPrice: fb.currentPrice, multiplier: 1 });
      }

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, applyEventData]);

  useEffect(() => {
    if (!socket || !id || !event) return;
    socket.emit('joinEvent', id);

    const onLocked = ({ row, number, userId: uid }) => {
      setSeats((prev) =>
        prev.map((s) =>
          s.row === row && s.number === number ? { ...s, status: 'locked', lockedBy: uid } : s
        )
      );
    };
    const onUnlocked = ({ row, number }) => {
      setSeats((prev) =>
        prev.map((s) =>
          s.row === row && s.number === number
            ? { ...s, status: 'available', lockedBy: undefined }
            : s
        )
      );
      setSelectedSeats((sel) => sel.filter((s) => !(s.row === row && s.number === number)));
    };

    socket.on('seatLocked', onLocked);
    socket.on('seatUnlocked', onUnlocked);
    socket.on('liveBooking', (data) => setAnalytics(data));
    socket.on('analyticsUpdate', setAnalytics);
    socket.emit('requestAnalytics', id);

    return () => {
      socket.off('seatLocked', onLocked);
      socket.off('seatUnlocked', onUnlocked);
      socket.off('liveBooking');
      socket.off('analyticsUpdate');
    };
  }, [socket, id, event]);

  const seatTotalUsd = selectedSeats.reduce((sum, sel) => {
    const seat = seats.find((s) => s.row === sel.row && s.number === sel.number);
    const zone = event?.zones?.find((z) => z.name === seat?.zone);
    const base = pricing?.currentPrice || event?.currentPrice || event?.basePrice || 0;
    return sum + base * (zone?.multiplier || 1);
  }, 0);

  const openPayment = () => {
    if (!selectedSeats.length) return toast.error('Select at least one seat');
    setPaymentOpen(true);
  };

  const onPaymentSuccess = (data) => {
    setSelectedSeats([]);
    loadEventById(id).then((r) => {
      if (r?.event) {
        setSeats(r.event.seats || []);
        setEvent(r.event);
      }
    });
    setTimeout(() => navigate(`/bookings/${data.booking._id}`), 1500);
  };

  if (loading || !event) return <Loader />;

  const unitPrice = pricing?.currentPrice || event.currentPrice || event.basePrice;

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <img
            src={event.image}
            alt={event.title}
            className="h-64 w-full rounded-2xl object-cover md:h-80"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=400&fit=crop';
            }}
          />
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="ee-chip rounded-full px-3 py-1 text-xs font-semibold">{event.category}</span>
            {event.tags?.map((t) => (
              <span key={t} className="rounded-full ee-surface-2 border ee-border px-3 py-1 text-xs ee-text-muted">
                {t}
              </span>
            ))}
          </div>
          <h1 className="mt-4 text-3xl font-bold ee-text">{event.title}</h1>
          <p className="mt-2 ee-text-muted">
            {event.venue} · {event.location} · {new Date(event.date).toLocaleString()}
          </p>
          <p className="mt-4 leading-relaxed ee-text">{event.description}</p>
          {pricing && (
            <div className="mt-4 rounded-xl border ee-border ee-surface-2 p-4 text-sm ee-text">
              Dynamic Pricing: <strong className="ee-text">{formatPrice(pricing.currentPrice)}</strong>
              <span className="ee-text-muted">
                {' '}
                (×{pricing.multiplier?.toFixed(2) ?? '1.00'} · base {formatPrice(event.basePrice)})
              </span>
            </div>
          )}
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-semibold ee-text">Select Seats</h2>
            <SeatMap
              event={event}
              seats={seats}
              setSeats={setSeats}
              selectedSeats={selectedSeats}
              setSelectedSeats={setSelectedSeats}
            />
          </div>
        </div>
        <div className="space-y-6">
          <div className="sticky top-24 rounded-xl ee-card p-6">
            <p className="text-sm ee-text-muted">From</p>
            <p className="text-3xl font-bold ee-success-text">{formatPrice(unitPrice)}</p>
            <p className="text-xs ee-text-subtle">Prices in {currency}</p>
            <hr className="my-4 ee-border" />
            <p className="text-sm ee-text-muted">{selectedSeats.length} seat(s) selected</p>
            {selectedSeats.length > 0 && (
              <p className="mt-1 text-lg font-semibold ee-text">Subtotal: {formatPrice(seatTotalUsd)}</p>
            )}
            {analytics && (
              <p className="mt-2 text-xs ee-text-subtle">Live bookings: {analytics.bookingsCount}</p>
            )}
            <button
              type="button"
              onClick={openPayment}
              className="mt-4 w-full rounded-xl ee-btn-primary py-3 font-medium"
            >
              Pay Now — {selectedSeats.length ? formatPrice(seatTotalUsd) : formatPrice(unitPrice)}
            </button>
          </div>
          <EventChat
            eventId={id}
            eventContext={{
              eventTitle: event.title,
              venue: event.venue,
              category: event.category,
              price: formatPrice(unitPrice),
            }}
          />
        </div>
        <div className="lg:col-span-3">
          <EventFeedback eventId={id} />
        </div>
      </div>

      <PaymentModal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        eventId={id}
        eventTitle={event.title}
        selectedSeats={selectedSeats}
        subtotalUsd={seatTotalUsd}
        onSuccess={onPaymentSuccess}
      />
    </>
  );
}
