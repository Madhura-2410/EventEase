import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import { getCachedTickets } from '../utils/offlineStorage';
import { useCurrency } from '../context/CurrencyContext';

export default function Bookings() {
  const { formatPrice } = useCurrency();
  const [bookings, setBookings] = useState([]);
  const [offlineTickets, setOfflineTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setOfflineTickets(getCachedTickets());
    api.get('/bookings/my').then((r) => setBookings(r.data.bookings)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">My Bookings</h1>
      {!navigator.onLine && offlineTickets.length > 0 && (
        <div className="mb-6 rounded-xl border border-amber-600/50 bg-amber-900/20 p-4">
          <p className="font-medium text-amber-400">Offline Mode</p>
          <p className="text-sm text-slate-400">{offlineTickets.length} cached ticket(s) available</p>
        </div>
      )}
      <div className="space-y-4">
        {bookings.map((b) => (
          <Link key={b._id} to={`/bookings/${b._id}`} className="block rounded-xl border border-slate-800 bg-slate-900 p-6 hover:border-indigo-500/50">
            <h3 className="font-semibold">{b.event?.title}</h3>
            <p className="text-sm text-slate-400">{b.event?.venue} · {new Date(b.event?.date).toLocaleDateString()}</p>
            <p className="mt-2 text-emerald-400">{formatPrice(b.totalAmount)} · {b.seats?.length} seat(s)</p>
          </Link>
        ))}
        {!bookings.length && <p className="text-slate-500">No bookings yet.</p>}
      </div>
    </div>
  );
}
