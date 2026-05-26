import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-lg rounded-2xl border ee-border ee-surface p-8">
      <h1 className="text-2xl font-bold ee-text">My Profile</h1>
      <div className="mt-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white">
          {(user?.name || 'U')[0].toUpperCase()}
        </div>
        <div>
          <p className="text-lg font-semibold ee-text">{user?.name}</p>
          <p className="ee-text-muted">{user?.email}</p>
          <p className="mt-1 text-sm capitalize text-indigo-500">{user?.role}</p>
        </div>
      </div>
      <div className="mt-6 rounded-xl ee-surface-2 p-4">
        <p className="text-sm ee-text-muted">Reward points</p>
        <p className="text-2xl font-bold text-amber-500">{user?.rewards?.points ?? 0}</p>
        <p className="text-sm ee-text-muted">Level {user?.rewards?.level ?? 1}</p>
      </div>
    </div>
  );
}
