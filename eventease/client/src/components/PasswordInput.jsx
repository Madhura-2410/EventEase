import { useState } from 'react';

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Password',
  id,
  autoComplete,
  error,
}) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`w-full rounded-xl ee-input px-4 py-3 pr-12 transition ${error ? 'border-red-500' : ''}`}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setShow((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-sm ee-text-muted hover:ee-text"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
