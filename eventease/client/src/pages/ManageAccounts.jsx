import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import { isValidGmail } from '../utils/emailValidate';

export default function ManageAccounts() {
  const {
    user,
    savedAccounts,
    activeAccountId,
    switchAccount,
    addAccount,
    removeAccount,
  } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [switchingId, setSwitchingId] = useState(null);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const validateAdd = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!isValidGmail(form.email)) e.email = 'Use a valid Gmail address (name@gmail.com)';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSwitch = async (accountId) => {
    if (accountId === activeAccountId) return;
    setSwitchingId(accountId);
    try {
      await switchAccount(accountId);
      toast.success('Switched account');
      navigate('/events', { replace: true });
    } catch {
      toast.error('Could not switch account');
    } finally {
      setSwitchingId(null);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!validateAdd()) return;
    setAdding(true);
    try {
      await addAccount(form.email.trim().toLowerCase(), form.password);
      toast.success('Account added and activated');
      setForm({ email: '', password: '' });
      navigate('/events', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add account');
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (accountId) => {
    const target = savedAccounts.find((a) => a.id === accountId);
    if (!target) return;
    if (!window.confirm(`Remove ${target.email} from saved accounts?`)) return;

    try {
      const result = await removeAccount(accountId);
      if (result) toast.success('Account removed');
      else {
        toast.success('Account removed — signed out');
        navigate('/login', { replace: true });
      }
    } catch {
      toast.error('Could not remove account');
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold ee-text">Manage Accounts</h1>
      <p className="mb-8 ee-text-muted">
        Save multiple Gmail accounts on this device, switch between them instantly, and remove any you no longer need.
      </p>

      <div className="mb-8 rounded-2xl border-2 border-indigo-500/30 ee-card p-6">
        <p className="text-xs font-medium uppercase tracking-wide ee-text-muted">Active account</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-bold text-white">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold ee-text">{user?.name}</p>
            <p className="truncate text-sm ee-text-muted">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full ee-chip px-3 py-0.5 text-xs font-medium capitalize">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold ee-text">Saved accounts ({savedAccounts.length})</h2>
      <div className="space-y-3">
        {savedAccounts.length === 0 ? (
          <p className="rounded-xl ee-surface-2 p-4 text-sm ee-text-muted">No saved accounts yet. Add one below.</p>
        ) : (
          savedAccounts.map((acc) => {
            const isActive = acc.id === activeAccountId || acc.email === user?.email;
            const initial = (acc.name || acc.email).charAt(0).toUpperCase();
            return (
              <div
                key={acc.id}
                className={`flex flex-col gap-4 rounded-2xl border p-4 transition sm:flex-row sm:items-center sm:justify-between ${
                  isActive ? 'border-indigo-500/50 bg-indigo-500/5' : 'ee-border ee-card'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                      isActive ? 'bg-gradient-to-br from-indigo-500 to-violet-600' : 'bg-slate-500'
                    }`}
                  >
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium ee-text">{acc.name}</p>
                    <p className="truncate text-sm ee-text-muted">{acc.email}</p>
                    {isActive && (
                      <span className="mt-1 inline-block text-xs font-medium text-indigo-500 dark:text-indigo-400">
                        Active
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  {!isActive && (
                    <button
                      type="button"
                      disabled={switchingId === acc.id}
                      onClick={() => handleSwitch(acc.id)}
                      className="rounded-lg ee-btn-primary px-4 py-2 text-sm font-medium disabled:opacity-50"
                    >
                      {switchingId === acc.id ? 'Switching…' : 'Switch'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(acc.id)}
                    className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-medium text-red-500 transition hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-10 rounded-2xl ee-card p-6">
        <h2 className="text-lg font-semibold ee-text">Add account</h2>
        <p className="mt-1 text-sm ee-text-muted">Sign in with another Gmail to save it on this device.</p>
        <form onSubmit={handleAdd} className="mt-6 space-y-4">
          <div>
            <label htmlFor="add-email" className="mb-1.5 block text-sm font-medium ee-text">
              Gmail address
            </label>
            <input
              id="add-email"
              type="email"
              autoComplete="username"
              placeholder="you@gmail.com"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              className={`w-full rounded-xl ee-input px-4 py-3 ${errors.email ? 'border-red-400' : ''}`}
            />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium ee-text">Password</label>
            <PasswordInput
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="At least 6 characters"
              error={errors.password}
              autoComplete="current-password"
            />
          </div>
          <button
            type="submit"
            disabled={adding}
            className="w-full rounded-xl ee-btn-primary py-3 font-semibold disabled:opacity-50 sm:w-auto sm:px-8"
          >
            {adding ? 'Adding…' : 'Add & switch to account'}
          </button>
        </form>
      </div>
    </div>
  );
}
