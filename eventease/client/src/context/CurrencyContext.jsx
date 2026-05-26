import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { FILTER_CURRENCIES, CURRENCY_REGION_MAP } from '../utils/currencyRegions';

export const CURRENCIES = {
  USD: { symbol: '$', label: 'USD', rate: 1, region: 'US' },
  EUR: { symbol: '€', label: 'EUR', rate: 0.92, region: 'EU' },
  GBP: { symbol: '£', label: 'GBP', rate: 0.79, region: 'UK' },
  INR: { symbol: '₹', label: 'INR', rate: 83.12, region: 'IN' },
};

const STORAGE_KEY = 'eventease_currency';
const CurrencyContext = createContext(null);

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrencyState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return FILTER_CURRENCIES.includes(saved) ? saved : 'USD';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currency);
  }, [currency]);

  const setCurrency = (code) => {
    if (CURRENCIES[code]) setCurrencyState(code);
  };

  const region = CURRENCY_REGION_MAP[currency] || 'US';

  const convert = useCallback(
    (amountUsd) => {
      const n = Number(amountUsd) || 0;
      const rate = CURRENCIES[currency]?.rate || 1;
      return n * rate;
    },
    [currency]
  );

  const formatPrice = useCallback(
    (amountUsd, options = {}) => {
      const { decimals } = options;
      const c = CURRENCIES[currency];
      const value = convert(amountUsd);
      const d = decimals ?? (currency === 'INR' ? 0 : 2);
      const formatted = value.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
      return `${c.symbol}${formatted}`;
    },
    [currency, convert]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        convert,
        formatPrice,
        currencies: CURRENCIES,
        filterCurrencies: FILTER_CURRENCIES,
        region,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
