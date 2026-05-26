import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { cacheEvents } from '../utils/eventCache';

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const t = await api.get('/recommendations/trending');
        const trendingList = t.data.events || [];
        setTrending(trendingList);
        if (user) {
          const r = await api.get('/recommendations');
          setRecommended(r.data.events || []);
        }
        const all = await api.get('/events');
        cacheEvents(all.data.events || trendingList);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) return <Loader />;

  return (
    <div>
      <section className="ee-hero relative overflow-hidden rounded-3xl px-8 py-20">
        <h1 className="text-4xl font-bold ee-hero-text md:text-5xl">EventEase</h1>
        <p className="mt-4 max-w-xl text-lg ee-hero-sub">Smart event management — book tickets, pick seats, earn rewards.</p>
        <Link to="/events" className="mt-8 inline-block rounded-xl bg-white px-6 py-3 font-medium text-indigo-700 hover:bg-indigo-50">
          Explore Events
        </Link>
      </section>

      {recommended.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold ee-text">Recommended For You</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((e) => (
              <EventCard key={e._id} event={e} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-6 text-2xl font-bold ee-text">Trending Events</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((e) => (
            <EventCard key={e._id} event={e} />
          ))}
        </div>
      </section>
    </div>
  );
}
