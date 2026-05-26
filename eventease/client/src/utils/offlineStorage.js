const CACHE_KEY = 'eventease_offline_tickets';
const PENDING_KEY = 'eventease_pending_sync';

export const cacheTicket = (ticket) => {
  const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
  const idx = cached.findIndex((t) => t._id === ticket._id);
  if (idx >= 0) cached[idx] = ticket;
  else cached.push(ticket);
  localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
};

export const getCachedTickets = () => JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');

export const queuePendingAction = (action) => {
  const pending = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]');
  pending.push({ ...action, timestamp: Date.now() });
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
};

export const getPendingActions = () => JSON.parse(localStorage.getItem(PENDING_KEY) || '[]');

export const clearPendingActions = () => localStorage.removeItem(PENDING_KEY);

export const syncPendingActions = async (api) => {
  const pending = getPendingActions();
  if (!pending.length || !navigator.onLine) return;
  for (const action of pending) {
    try {
      if (action.type === 'feedback') await api.post('/feedback', action.data);
    } catch (_) {}
  }
  clearPendingActions();
};
