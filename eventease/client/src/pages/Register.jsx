import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { isValidGmail } from '../utils/emailValidate';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!isValidGmail(form.email)) e.email = 'Please enter a valid Gmail address (name@gmail.com)';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.confirmPassword && form.password !== form.confirmPassword) {
      e.confirmPassword = 'Passwords do not match';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        name: form.name.trim() || form.email.split('@')[0],
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      });
      toast.success('Welcome to EventEase!');
      navigate('/events', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout mode="register">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium ee-text">
            Full name <span className="font-normal ee-text-subtle">(optional)</span>
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl ee-input px-4 py-3"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium ee-text">
            Gmail address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="you@gmail.com"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            className={`w-full rounded-xl ee-input px-4 py-3 ${errors.email ? 'border-red-400' : ''}`}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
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
            autoComplete="new-password"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium ee-text">Confirm password</label>
          <PasswordInput
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            placeholder="Confirm password"
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        <div>
          <label htmlFor="role" className="mb-1.5 block text-sm font-medium ee-text">Account type</label>
          <select
            id="role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full rounded-xl ee-input px-4 py-3"
          >
            <option value="user">Attendee</option>
            <option value="organizer">Event Organizer</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl ee-btn-primary py-3.5 font-semibold shadow-lg shadow-indigo-500/25 transition hover:scale-[1.02] disabled:opacity-50"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm ee-text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
