import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import EventCard from '../components/EventCard';
import EventFilters, { defaultFilters, RATINGS } from '../components/EventFilters';
import Loader from '../components/Loader';
import { useCurrency } from '../context/CurrencyContext';
import { eventMatchesCurrency, getPriceRanges, inferRegion } from '../utils/currencyRegions';
import { cacheEvents } from '../utils/eventCache';

const CATEGORIES = ['All', 'Music', 'Tech', 'Sports', 'Workshops', 'Cultural', 'Gaming', 'Arts', 'Food'];

export default function Events() {
  const [allEvents, setAllEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const { currency } = useCurrency();

  useEffect(() => {
    api
      .get('/events')
      .then((r) => {
        const events = (r.data.events || []).map((e) => ({
          ...e,
          region: e.region || inferRegion(e.location),
        }));
        setAllEvents(events);
        cacheEvents(events);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setFilters((f) => ({ ...f, location: '', priceRange: 'all' }));
  }, [currency]);

  const regionEvents = useMemo(
    () => allEvents.filter((e) => eventMatchesCurrency(e, currency)),
    [allEvents, currency]
  );

  const locations = useMemo(() => {
    const set = new Set(regionEvents.map((e) => e.location).filter(Boolean));
    return [...set].sort();
  }, [regionEvents]);

  const priceRanges = useMemo(() => getPriceRanges(currency), [currency]);

  const filteredEvents = useMemo(() => {
    let list = [...regionEvents];
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.title?.toLowerCase().includes(q) ||
          e.description?.toLowerCase().includes(q) ||
          e.location?.toLowerCase().includes(q) ||
          e.category?.toLowerCase().includes(q)
      );
    }

    if (filters.category !== 'All') {
      list = list.filter((e) => e.category === filters.category);
    }

    if (filters.location) {
      list = list.filter((e) => e.location === filters.location);
    }

    if (filters.eventType !== 'All') {
      list = list.filter((e) => (e.eventType || 'In-Person') === filters.eventType);
    }

    const priceCfg = priceRanges.find((p) => p.id === filters.priceRange);
    if (priceCfg && priceCfg.id !== 'all') {
      list = list.filter((e) => {
        const p = e.currentPrice ?? e.basePrice ?? 0;
        return p >= priceCfg.min && p < priceCfg.max;
      });
    }

    const ratingCfg = RATINGS.find((r) => r.id === filters.rating);
    if (ratingCfg && ratingCfg.id !== 'all') {
      list = list.filter((e) => (e.avgRating ?? 4) >= ratingCfg.min);
    }

    const sort = filters.sortBy;
    list.sort((a, b) => {
      if (sort === 'price-asc') return (a.currentPrice ?? a.basePrice) - (b.currentPrice ?? b.basePrice);
      if (sort === 'price-desc') return (b.currentPrice ?? b.basePrice) - (a.currentPrice ?? a.basePrice);
      if (sort === 'rating') return (b.avgRating ?? 0) - (a.avgRating ?? 0);
      if (sort === 'popular') return (b.bookingsCount ?? 0) - (a.bookingsCount ?? 0);
      return new Date(a.date) - new Date(b.date);
    });

    return list.filter((e) => e._id || e.id);
  }, [regionEvents, search, filters, priceRanges]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold ee-text">Discover Events & Courses</h1>
        <p className="mt-1 ee-text-muted">
          Prices shown in {currency} · Events matched to your selected region
        </p>
      </div>

      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, category, or location..."
          className="w-full rounded-xl ee-input px-4 py-3 transition focus:ring-2 focus:ring-indigo-500/30"
        />
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <EventFilters
          filters={filters}
          setFilters={setFilters}
          locations={locations}
          categories={CATEGORIES}
          onReset={() => setFilters({ ...defaultFilters })}
          resultCount={filteredEvents.length}
        />

        <div className="min-w-0 flex-1">
          {loading ? (
            <Loader />
          ) : filteredEvents.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredEvents.map((e) => (
                <EventCard key={String(e._id || e.id)} event={e} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl ee-card py-16 text-center">
              <p className="ee-text-muted">No events match your filters for {currency}.</p>
              <button
                type="button"
                onClick={() => {
                  setFilters({ ...defaultFilters });
                  setSearch('');
                }}
                className="mt-4 ee-btn-primary rounded-lg px-4 py-2 text-sm"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
