import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { isValidGmail } from '../utils/emailValidate';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!isValidGmail(form.email)) {
      e.email = 'Please enter a valid Gmail address (name@gmail.com)';
    }
    if (!form.password) {
      e.password = 'Password is required';
    } else if (form.password.length < 6) {
      e.password = 'Password must be at least 6 characters';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setErrors({});
    try {
      await login(form.email.trim().toLowerCase(), form.password);
      toast.success('Welcome to EventEase!');
      navigate('/events', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message;
      if (msg?.toLowerCase().includes('gmail') || msg?.toLowerCase().includes('email')) {
        setErrors((prev) => ({ ...prev, email: msg }));
      } else if (msg?.toLowerCase().includes('password')) {
        setErrors((prev) => ({ ...prev, password: msg }));
      } else {
        toast.error(msg || 'Sign in failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="login">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium ee-text">
            Gmail address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@gmail.com"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            className={`w-full rounded-xl ee-input px-4 py-3 transition ${errors.email ? 'border-red-400' : ''}`}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium ee-text">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => {
              setForm({ ...form, password: e.target.value });
              setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            placeholder="At least 6 characters"
            error={errors.password}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl ee-btn-primary py-3.5 font-semibold shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02] disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm ee-text-muted">
        New here?{' '}
        <Link to="/register" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}
