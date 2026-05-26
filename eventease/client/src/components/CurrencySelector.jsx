import { useCurrency } from '../context/CurrencyContext';

export default function CurrencySelector({ className = '', onChange }) {
  const { currency, setCurrency, currencies, filterCurrencies } = useCurrency();
  const codes = filterCurrencies || Object.keys(currencies);

  return (
    <select
      value={currency}
      onChange={(e) => {
        setCurrency(e.target.value);
        onChange?.(e.target.value);
      }}
      className={`rounded-lg ee-input px-3 py-2 text-sm ${className}`}
      aria-label="Select currency"
    >
      {codes.map((code) => {
        const c = currencies[code];
        return (
          <option key={code} value={code}>
            {c.label} ({c.symbol})
          </option>
        );
      })}
    </select>
  );
}
