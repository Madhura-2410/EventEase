/** Supported filter/display currencies */
export const FILTER_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR'];

export const CURRENCY_REGION_MAP = {
  USD: 'US',
  EUR: 'EU',
  GBP: 'UK',
  INR: 'IN',
};

export const REGION_LABELS = {
  US: 'United States',
  EU: 'Europe',
  UK: 'United Kingdom',
  IN: 'India',
  GLOBAL: 'Worldwide',
};

/** Infer region from location string (client-side; mirrors server) */
export const inferRegion = (location) => {
  const loc = (location || '').trim().toLowerCase();
  if (!loc || loc === 'online') return 'GLOBAL';

  if (/\b(london|manchester|edinburgh|birmingham|glasgow|liverpool|uk|united kingdom|england|scotland|wales)\b/.test(loc)) {
    return 'UK';
  }

  if (
    /\bindia\b/.test(loc) ||
    /\b(mumbai|delhi|bangalore|bengaluru|chennai|hyderabad|kolkata|pune|ahmedabad|jaipur|gurgaon|noida|kochi|goa)\b/.test(loc)
  ) {
    return 'IN';
  }

  if (
    /\b(paris|berlin|munich|madrid|rome|milan|amsterdam|brussels|vienna|dublin|barcelona|lisbon|france|germany|spain|italy|netherlands|belgium|austria|portugal)\b/.test(loc)
  ) {
    return 'EU';
  }

  if (/\b(new york|los angeles|chicago|houston|phoenix|san diego|seattle|austin|denver|boston|miami|atlanta|dallas|philadelphia|united states|usa)\b/.test(loc)) {
    return 'US';
  }

  if (/, [a-z]{2}$/i.test(location.trim())) {
    return 'US';
  }

  return 'GLOBAL';
};

export const eventMatchesCurrency = (event, currencyCode) => {
  const target = CURRENCY_REGION_MAP[currencyCode] || 'US';
  const region = event.region || inferRegion(event.location);
  return region === target || region === 'GLOBAL';
};

export const getPriceRanges = (currencyCode, formatPrice) => {
  const sym = { USD: '$', EUR: '€', GBP: '£', INR: '₹' }[currencyCode] || '$';
  const bands = {
    USD: [
      { id: 'all', label: 'Any price', min: 0, max: Infinity },
      { id: 'budget', label: `Under ${sym}25`, min: 0, max: 25 },
      { id: 'mid', label: `${sym}25 – ${sym}75`, min: 25, max: 75 },
      { id: 'premium', label: `${sym}75+`, min: 75, max: Infinity },
    ],
    EUR: [
      { id: 'all', label: 'Any price', min: 0, max: Infinity },
      { id: 'budget', label: `Under ${sym}22`, min: 0, max: 24 },
      { id: 'mid', label: `${sym}22 – ${sym}70`, min: 24, max: 70 },
      { id: 'premium', label: `${sym}70+`, min: 70, max: Infinity },
    ],
    GBP: [
      { id: 'all', label: 'Any price', min: 0, max: Infinity },
      { id: 'budget', label: `Under ${sym}20`, min: 0, max: 20 },
      { id: 'mid', label: `${sym}20 – ${sym}60`, min: 20, max: 60 },
      { id: 'premium', label: `${sym}60+`, min: 60, max: Infinity },
    ],
    INR: [
      { id: 'all', label: 'Any price', min: 0, max: Infinity },
      { id: 'budget', label: `Under ${sym}500`, min: 0, max: 6 },
      { id: 'mid', label: `${sym}500 – ${sym}2000`, min: 6, max: 24 },
      { id: 'premium', label: `${sym}2000+`, min: 24, max: Infinity },
    ],
  };
  return bands[currencyCode] || bands.USD;
};
