/**
 * Small, dependency-free date helpers.
 *
 * The app deliberately avoids pulling in date-fns/dayjs/moment: every
 * operation it needs (format as yyyy-MM-dd, add days, month boundaries,
 * day-of-week) is a handful of lines with the native `Date` API, and
 * skipping the dependency keeps the production bundle smaller — in line
 * with the brief's "no unnecessary libraries" requirement.
 */

/** Formats a Date as a local `yyyy-MM-dd` string (Firestore document key). */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses a `yyyy-MM-dd` string into a local Date at midnight. */
export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
  
}
export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

/** Number of whole days between two dates (b - a), ignoring time-of-day. */
export function daysBetween(a: Date, b: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / msPerDay);
}

export function formatLongDate(date: Date): string {
  const formatted = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

const MONTH_LABELS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function monthLabel(date: Date): string {
  return `${MONTH_LABELS[date.getMonth()]} ${date.getFullYear()}`;
}

export function shortMonthLabel(monthIndex: number): string {
  return MONTH_LABELS[monthIndex].slice(0, 3);
}

/**
 * Builds a chronological list of `yyyy-MM-dd` keys for the trailing
 * `weeks` weeks (default 53, matching a GitHub-style yearly calendar),
 * aligned so the range ends on `endDate` and starts on a Sunday.
 */
export function buildTrailingWeeksRange(endDate: Date, weeks = 53): { start: Date; end: Date } {
  const end = new Date(endDate);
  const start = addDays(end, -(weeks * 7 - 1));
  // Align to the previous Sunday so full weeks/columns render cleanly.
  const alignedStart = addDays(start, -start.getDay());
  return { start: alignedStart, end };
}
