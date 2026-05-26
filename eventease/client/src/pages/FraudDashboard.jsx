import { useEffect, useState } from 'react';
import api from '../api/axios';
import Loader from '../components/Loader';

export default function FraudDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/fraud').then((r) => setData(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const resolve = async (id) => {
    await api.patch(`/fraud/${id}/resolve`);
    load();
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Fraud Alerts</h1>
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl bg-slate-900 p-4"><p className="text-sm text-slate-400">Total</p><p className="text-2xl font-bold">{data.stats.total}</p></div>
        <div className="rounded-xl bg-slate-900 p-4"><p className="text-sm text-slate-400">Unresolved</p><p className="text-2xl font-bold text-red-400">{data.stats.unresolved}</p></div>
        <div className="rounded-xl bg-slate-900 p-4"><p className="text-sm text-slate-400">Duplicate</p><p className="text-2xl font-bold">{data.stats.byType.duplicate}</p></div>
        <div className="rounded-xl bg-slate-900 p-4"><p className="text-sm text-slate-400">Fake QR</p><p className="text-2xl font-bold">{data.stats.byType.fakeQr}</p></div>
      </div>
      <div className="space-y-3">
        {data.alerts.map((a) => (
          <div key={a._id} className={`rounded-xl border p-4 ${a.resolved ? 'border-slate-800 bg-slate-900/50' : 'border-red-800/50 bg-red-900/10'}`}>
            <div className="flex justify-between">
              <span className="font-medium text-red-400">{a.type}</span>
              {!a.resolved && <button onClick={() => resolve(a._id)} className="text-sm text-indigo-400">Resolve</button>}
            </div>
            <p className="mt-1 text-sm text-slate-400">{a.details}</p>
            <p className="text-xs text-slate-600">{new Date(a.createdAt).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
