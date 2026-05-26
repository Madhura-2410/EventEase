import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';

export default function OrganizerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qrCode, setQrCode] = useState('');
  const [validateResult, setValidateResult] = useState(null);

  useEffect(() => {
    api.get('/events/dashboard/organizer').then((r) => setData(r.data)).finally(() => setLoading(false));
  }, []);

  const validate = async () => {
    const { data } = await api.post('/bookings/validate', { qrCode });
    setValidateResult(data);
  };

  if (loading) return <Loader />;

  const { events, stats } = data;

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Organizer Dashboard</h1>
        <Link to="/organizer/create" className="rounded-xl bg-indigo-600 px-4 py-2 hover:bg-indigo-500">Create Event</Link>
      </div>
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        {[
          ['Events', stats.totalEvents],
          ['Bookings', stats.totalBookings],
          ['Views', stats.totalViews],
          ['Revenue', `$${Math.round(stats.revenue)}`],
        ].map(([label, val]) => (
          <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-2xl font-bold">{val}</p>
          </div>
        ))}
      </div>
      <div className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 font-semibold">Validate Ticket QR</h2>
        <div className="flex gap-2">
          <input value={qrCode} onChange={(e) => setQrCode(e.target.value)} placeholder="Enter QR code ID" className="flex-1 rounded-lg bg-slate-800 px-4 py-2" />
          <button onClick={validate} className="rounded-lg bg-indigo-600 px-4 py-2">Validate</button>
        </div>
        {validateResult && (
          <p className={`mt-2 text-sm ${validateResult.valid ? 'text-emerald-400' : 'text-red-400'}`}>
            {validateResult.valid ? 'Valid ticket' : validateResult.reason}
          </p>
        )}
      </div>
      <div className="space-y-4">
        {events.map((e) => (
          <div key={e._id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div>
              <h3 className="font-semibold">{e.title}</h3>
              <p className="text-sm text-slate-400">{e.bookingsCount} bookings · {e.views} views</p>
            </div>
            <Link to={`/events/${e._id}`} className="text-indigo-400 text-sm">View</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
