import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import CurrencySelector from './CurrencySelector';
import { getPriceRanges, REGION_LABELS, CURRENCY_REGION_MAP } from '../utils/currencyRegions';
const RATINGS = [
  { id: 'all', label: 'Any rating', min: 0 },
  { id: '4', label: '4★ & up', min: 4 },
  { id: '4.5', label: '4.5★ & up', min: 4.5 },
];

export const defaultFilters = {
  priceRange: 'all',
  location: '',
  category: 'All',
  eventType: 'All',
  rating: 'all',
  sortBy: 'date',
};

export { RATINGS };

export default function EventFilters({
  filters,
  setFilters,
  locations,
  categories,
  onReset,
  resultCount,
  onCurrencyChange,
}) {
  const [open, setOpen] = useState(true);
  const { currency, region } = useCurrency();
  const priceRanges = getPriceRanges(currency);
  const regionLabel = REGION_LABELS[CURRENCY_REGION_MAP[currency]] || 'your region';

  const update = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  const handleCurrencyChange = (code) => {
    setFilters((f) => ({ ...f, location: '', priceRange: 'all' }));
    onCurrencyChange?.(code);
  };

  return (
    <aside className="lg:w-72 lg:shrink-0">
      <div className="sticky top-24 flex max-h-[calc(100vh-6rem)] flex-col rounded-2xl ee-card transition-all duration-300">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex shrink-0 items-center justify-between border-b ee-border px-4 py-3 lg:cursor-default"
        >
          <span className="font-semibold ee-text">Filters</span>
          <span className="text-xs ee-text-muted lg:hidden">{open ? '▲' : '▼'}</span>
        </button>

        <div
          className={`flex min-h-0 flex-1 flex-col transition-all duration-300 lg:!max-h-none lg:!opacity-100 ${
            open ? 'max-h-[calc(100vh-10rem)] opacity-100' : 'max-h-0 opacity-0 lg:max-h-none'
          }`}
        >
          <div
            className="ee-filter-scroll flex-1 space-y-5 overflow-y-auto overflow-x-hidden p-4 scroll-smooth"
            style={{ scrollbarGutter: 'stable' }}
          >
            <div className="rounded-xl border ee-border ee-surface-2 p-3">
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">
                Currency type
              </label>
              <CurrencySelector className="w-full" onChange={handleCurrencyChange} />
              <p className="mt-2 text-[11px] leading-snug ee-text-subtle">
                Showing prices in {currency} · Suggested for {regionLabel}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">Sort by</label>
              <select
                value={filters.sortBy}
                onChange={(e) => update('sortBy', e.target.value)}
                className="w-full rounded-lg ee-input px-3 py-2 text-sm"
              >
                <option value="date">Date (soonest)</option>
                <option value="price-asc">Price (low to high)</option>
                <option value="price-desc">Price (high to low)</option>
                <option value="rating">Rating</option>
                <option value="popular">Popularity</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">
                Price range ({currency})
              </label>
              <select
                value={filters.priceRange}
                onChange={(e) => update('priceRange', e.target.value)}
                className="w-full rounded-lg ee-input px-3 py-2 text-sm"
              >
                {priceRanges.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">
                Location ({regionLabel})
              </label>
              <select
                value={filters.location}
                onChange={(e) => update('location', e.target.value)}
                className="w-full rounded-lg ee-input px-3 py-2 text-sm"
              >
                <option value="">All in region</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">Category</label>
              <select
                value={filters.category}
                onChange={(e) => update('category', e.target.value)}
                className="w-full rounded-lg ee-input px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">Event type</label>
              <select
                value={filters.eventType}
                onChange={(e) => update('eventType', e.target.value)}
                className="w-full rounded-lg ee-input px-3 py-2 text-sm"
              >
                <option value="All">All types</option>
                <option value="In-Person">In-Person</option>
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide ee-text-muted">Rating</label>
              <select
                value={filters.rating}
                onChange={(e) => update('rating', e.target.value)}
                className="w-full rounded-lg ee-input px-3 py-2 text-sm"
              >
                {RATINGS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="shrink-0 space-y-3 border-t ee-border p-4">
            <button type="button" onClick={onReset} className="w-full rounded-lg ee-btn-secondary py-2 text-sm font-medium">
              Clear filters
            </button>
            <p className="text-center text-xs ee-text-muted">
              {resultCount} event{resultCount !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
