// Dates and categories for each update, newest first.
// The words live in content/src/fieldConfig/updates.json under the same id.

export const CATEGORY_IDS = ['grants', 'rules', 'events'];

export const UPDATES = [
  { id: 'storefront-grants', date: '2026-12-09', category: 'grants' },
  { id: 'online-seller-records', date: '2026-12-02', category: 'rules' },
  { id: 'year-end-webinar', date: '2026-11-18', category: 'events' },
  { id: 'paid-leave-notice', date: '2026-11-05', category: 'rules' },
  { id: 'equipment-loans', date: '2026-10-27', category: 'grants' },
  { id: 'business-expo', date: '2026-10-14', category: 'events' },
  { id: 'registered-agent', date: '2026-09-30', category: 'rules' },
  { id: 'mentor-matching', date: '2026-09-12', category: 'grants' },
];

/**
 * Format a YYYY-MM-DD date in the visitor's language. The date is read as UTC
 * so the day never shifts with the visitor's time zone.
 */
export function dateParts(iso, lang) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const format = (options) => {
    try {
      return new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...options }).format(date);
    } catch {
      return new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...options }).format(date);
    }
  };

  return {
    day: String(day).padStart(2, '0'),
    monthYear: format({ month: 'short', year: 'numeric' }),
    long: format({ dateStyle: 'long' }),
  };
}
