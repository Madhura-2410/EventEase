import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function AuthLayout({ children, mode = 'login' }) {
  const { toggleTheme, isDark } = useTheme();

  return (
    <div className="auth-page relative min-h-screen overflow-hidden transition-colors duration-500">
      <div className="auth-bg-gradient pointer-events-none absolute inset-0" aria-hidden />
      <div className="auth-orb auth-orb-1 pointer-events-none absolute" aria-hidden />
      <div className="auth-orb auth-orb-2 pointer-events-none absolute" aria-hidden />

      <button
        type="button"
        onClick={toggleTheme}
        className="absolute right-4 top-4 z-20 flex items-center gap-2 rounded-full auth-glass px-4 py-2 text-sm font-medium ee-text shadow-lg transition hover:scale-105"
        aria-label="Toggle theme"
      >
        <span>{isDark ? '☀️' : '🌙'}</span>
        <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'} mode</span>
      </button>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="auth-card w-full max-w-[440px] animate-[fadeIn_0.5s_ease-out]">
          <div className="mb-8 text-center">
            <Link
              to="/login"
              className="inline-block text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent sm:text-4xl"
            >
              EventEase
            </Link>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed ee-text-muted sm:text-base">
              Your smart platform for discovering events, booking seats, and managing tickets effortlessly.
            </p>
          </div>

          <div className="auth-glass rounded-2xl p-6 sm:p-8">
            <h2 className="mb-1 text-center text-lg font-semibold ee-text">
              {mode === 'register' ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mb-6 text-center text-xs ee-text-subtle">
              {mode === 'register'
                ? 'Sign up to start exploring events'
                : 'Sign in to continue to your events'}
            </p>
            {children}
          </div>

          <p className="mt-6 text-center text-xs ee-text-subtle">
            Secure access · Real-time bookings · 24/7 support
          </p>
        </div>
      </div>
    </div>
  );
}
