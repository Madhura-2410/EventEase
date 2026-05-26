import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function ProfileMenu() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const initial = (user?.name || user?.email || 'U').charAt(0).toUpperCase();

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login', { replace: true });
  };

  const items = [
    { to: '/profile', label: 'My Profile', icon: '👤' },
    { to: '/change-password', label: 'Change Password', icon: '🔒' },
    { to: '/manage-accounts', label: 'Manage Accounts', icon: '👥' },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-lg ring-2 ring-indigo-400/30 transition hover:scale-105"
        aria-label="Profile menu"
      >
        {initial}
      </button>

      <div
        className={`absolute right-0 top-12 z-50 min-w-[220px] origin-top-right rounded-xl border ee-border ee-surface shadow-2xl transition-all duration-200 ${
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
        }`}
      >
        <div className="border-b ee-border px-4 py-3">
          <p className="font-semibold ee-text">{user?.name}</p>
          <p className="text-xs ee-text-muted truncate">{user?.email}</p>
        </div>

        <div className="p-2">
          {items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ee-text transition hover:bg-indigo-500/10 hover:text-indigo-500 dark:hover:text-indigo-300"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}

          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm ee-text transition hover:bg-indigo-500/10"
          >
            <span>{isDark ? '☀️' : '🌙'}</span>
            {isDark ? 'Light mode' : 'Dark mode'}
            <span className="ml-auto text-xs ee-text-muted">{theme}</span>
          </button>

          <hr className="my-2 ee-border" />

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-500 transition hover:bg-red-500/10"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
