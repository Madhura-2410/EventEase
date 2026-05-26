import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', description: '', category: 'Music', venue: '', location: '',
    date: '', basePrice: 50, rows: 6, cols: 8, image: '',
  });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/events', { ...form, date: new Date(form.date) });
      toast.success('Event created!');
      navigate(`/events/${data.event._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const fields = ['title', 'description', 'venue', 'location', 'date', 'basePrice', 'image'];
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-8 text-3xl font-bold">Create Event</h1>
      <form onSubmit={submit} className="space-y-4">
        {fields.map((f) => (
          <input key={f} type={f === 'date' ? 'datetime-local' : f === 'basePrice' ? 'number' : 'text'}
            required={f !== 'image'} placeholder={f} value={form[f]}
            onChange={(e) => setForm({ ...form, [f]: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3" />
        ))}
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
          {['Music', 'Tech', 'Sports', 'Arts', 'Food'].map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-4">
          <input type="number" placeholder="Rows" value={form.rows} onChange={(e) => setForm({ ...form, rows: +e.target.value })} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3" />
          <input type="number" placeholder="Cols" value={form.cols} onChange={(e) => setForm({ ...form, cols: +e.target.value })} className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3" />
        </div>
        <button type="submit" className="w-full rounded-xl bg-indigo-600 py-3 hover:bg-indigo-500">Create</button>
      </form>
    </div>
  );
}
