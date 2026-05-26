/** Date-only filter options for the Events page */
export const DATE_FILTER_OPTIONS = [
  { id: 'all', label: 'All dates' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'in_2_days', label: 'In 2 Days' },
  { id: 'this_weekend', label: 'This Weekend' },
  { id: 'next_week', label: 'Next Week' },
  { id: 'this_month', label: 'This Month' },
];

export const VALID_DATE_FILTER_IDS = new Set(DATE_FILTER_OPTIONS.map((o) => o.id));

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const endOfDay = (d) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};

/** Saturday–Sunday window for the weekend of the week containing `ref` */
const getThisWeekendRange = (ref) => {
  const now = startOfDay(ref);
  const day = now.getDay();
  const saturday = new Date(now);
  if (day === 6) {
    /* already Saturday */
  } else if (day === 0) {
    saturday.setDate(saturday.getDate() - 1);
  } else {
    saturday.setDate(saturday.getDate() + (6 - day));
  }
  const sunday = new Date(saturday);
  sunday.setDate(sunday.getDate() + 1);
  return { start: startOfDay(saturday), end: endOfDay(sunday) };
};

/** Monday–Sunday of the calendar week after the current week */
const getNextWeekRange = (ref) => {
  const now = startOfDay(ref);
  const day = now.getDay();
  const daysUntilNextMonday = day === 0 ? 1 : 8 - day;
  const monday = new Date(now);
  monday.setDate(monday.getDate() + daysUntilNextMonday);
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  return { start: startOfDay(monday), end: endOfDay(sunday) };
};

export const matchesDateFilter = (eventDate, dateRange) => {
  if (!dateRange || dateRange === 'all') return true;
  if (!VALID_DATE_FILTER_IDS.has(dateRange)) return true;

  const event = new Date(eventDate);
  if (Number.isNaN(event.getTime())) return false;

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  if (dateRange === 'today') {
    return event >= todayStart && event <= todayEnd;
  }

  if (dateRange === 'tomorrow') {
    const t = new Date(todayStart);
    t.setDate(t.getDate() + 1);
    return event >= t && event <= endOfDay(t);
  }

  if (dateRange === 'in_2_days') {
    const d = new Date(todayStart);
    d.setDate(d.getDate() + 2);
    return event >= d && event <= endOfDay(d);
  }

  if (dateRange === 'this_weekend') {
    const { start, end } = getThisWeekendRange(now);
    return event >= start && event <= end;
  }

  if (dateRange === 'next_week') {
    const { start, end } = getNextWeekRange(now);
    return event >= start && event <= end;
  }

  if (dateRange === 'this_month') {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return event >= monthStart && event <= monthEnd;
  }

  return true;
};

export const sanitizeDateRange = (value) =>
  VALID_DATE_FILTER_IDS.has(value) ? value : 'all';
