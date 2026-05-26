import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ProfileMenu from './ProfileMenu';

export default function Navbar() {
  const { user } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  return (
    <nav className="sticky top-0 z-50 border-b ee-border ee-nav backdrop-blur transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link
          to="/events"
          className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400"
        >
          EventEase
        </Link>
        <div className="flex flex-wrap items-center gap-3 text-sm ee-text">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg ee-btn-secondary px-3 py-2"
            title="Toggle theme"
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          <Link to="/home" className="ee-text ee-link font-medium">
            Home
          </Link>
          <Link to="/events" className="ee-text ee-link font-medium">
            Events
          </Link>
          <Link to="/bookings" className="ee-text ee-link font-medium">
            My Bookings
          </Link>
          <Link to="/rewards" className="ee-text ee-link font-medium">
            Rewards
          </Link>
          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <Link to="/organizer" className="ee-text ee-link font-medium">
              Dashboard
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin/fraud" className="ee-text ee-link font-medium">
              Fraud
            </Link>
          )}
          <ProfileMenu />
        </div>
      </div>
    </nav>
  );
}
