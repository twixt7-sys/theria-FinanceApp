/**
 * Local calendar days as `YYYY-MM-DD` keys — the shape records and notes store
 * in `date`. Built from local date parts on purpose: `toISOString()` would put
 * an evening west of Greenwich (or an early morning east of it) on the wrong day.
 */
export const localDayKey = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

/** Local midnight of a key, safe for formatting. Accepts full ISO strings too. */
export const dayKeyToDate = (key: string): Date => {
  const [year, month, day] = key.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const formatDayKey = (key: string, options: Intl.DateTimeFormatOptions): string =>
  dayKeyToDate(key).toLocaleDateString('en-US', options);
