import { useEffect, useState } from 'react';
import api from '../api/axios';
import Loader from '../components/Loader';

export default function Rewards() {
  const [rewards, setRewards] = useState(null);
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/gamification/me'), api.get('/gamification/leaderboard')])
      .then(([r, l]) => { setRewards(r.data); setLeaders(l.data.leaders); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h1 className="mb-6 text-3xl font-bold">My Rewards</h1>
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-indigo-900/50 to-violet-900/50 p-8">
          <p className="text-4xl font-bold text-amber-400">{rewards?.rewards?.points || 0} pts</p>
          <p className="mt-2">Level {rewards?.rewards?.level || 1}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {rewards?.rewards?.badges?.map((b) => (
              <span key={b.name} className="rounded-full bg-indigo-600/50 px-3 py-1 text-sm">{b.name}</span>
            ))}
          </div>
        </div>
        <h2 className="mt-8 mb-4 font-semibold">Recent Activity</h2>
        {rewards?.history?.map((h) => (
          <div key={h._id} className="mb-2 rounded-lg bg-slate-900 px-4 py-3 text-sm">
            +{h.points} — {h.description || h.action}
          </div>
        ))}
      </div>
      <div>
        <h2 className="mb-6 text-2xl font-bold">Leaderboard</h2>
        {leaders.map((u, i) => (
          <div key={u._id} className="mb-2 flex items-center gap-4 rounded-xl bg-slate-900 px-4 py-3">
            <span className="text-lg font-bold text-indigo-400">#{i + 1}</span>
            <span className="flex-1">{u.name}</span>
            <span className="text-amber-400">{u.rewards?.points} pts</span>
          </div>
        ))}
      </div>
    </div>
  );
}
