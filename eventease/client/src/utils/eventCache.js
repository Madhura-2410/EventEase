const CACHE_KEY = 'eventease_events_cache';

export const cacheEvents = (events) => {
  try {
    const slim = (events || []).map((e) => ({
      _id: e._id || e.id,
      id: e._id || e.id,
      title: e.title,
      description: e.description,
      category: e.category,
      venue: e.venue,
      location: e.location,
      date: e.date,
      image: e.image,
      basePrice: e.basePrice,
      currentPrice: e.currentPrice,
      seats: e.seats,
      zones: e.zones,
      tags: e.tags,
      eventType: e.eventType,
      avgRating: e.avgRating,
      bookingsCount: e.bookingsCount,
      region: e.region,
      status: e.status || 'published',
    }));
    localStorage.setItem(CACHE_KEY, JSON.stringify(slim));
  } catch {
    /* ignore quota errors */
  }
};

export const findCachedEvent = (id) => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    return list.find((e) => String(e._id || e.id) === String(id)) || null;
  } catch {
    return null;
  }
};

export const getCachedEvents = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};
