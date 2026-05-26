import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold ee-text">Settings</h1>
      <div className="rounded-2xl border ee-border ee-surface p-6">
        <h2 className="font-semibold ee-text">Appearance</h2>
        <div className="mt-4 flex gap-3">
          {['light', 'dark'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTheme(t)}
              className={`flex-1 rounded-xl border py-3 capitalize transition ${
                theme === t ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300' : 'ee-border ee-surface-2 ee-text'
              }`}
            >
              {t === 'light' ? '☀️ Light' : '🌙 Dark'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
