import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ChangePassword() {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });

  const submit = (e) => {
    e.preventDefault();
    if (form.next.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.next !== form.confirm) return toast.error('Passwords do not match');
    toast.success('Password updated (demo mode)');
    setForm({ current: '', next: '', confirm: '' });
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold ee-text">Change Password</h1>
      <form onSubmit={submit} className="space-y-4 rounded-2xl border ee-border ee-surface p-6">
        <input type="password" placeholder="Current password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} className="w-full rounded-xl border ee-input px-4 py-3" />
        <input type="password" required placeholder="New password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} className="w-full rounded-xl border ee-input px-4 py-3" />
        <input type="password" required placeholder="Confirm new password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="w-full rounded-xl border ee-input px-4 py-3" />
        <button type="submit" className="w-full rounded-xl bg-indigo-600 py-3 text-white hover:bg-indigo-500">Update Password</button>
      </form>
    </div>
  );
}
