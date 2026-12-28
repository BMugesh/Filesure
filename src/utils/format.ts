import type { MonetaryUnit } from '../data';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Formats an ISO date "2016-07-11" as "11 Jul 2016". */
export function formatDisplayDate(isoDate: string | null): string {
  if (!isoDate) return 'Undated';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTHS[monthIdx];
  if (!monthName) return isoDate;
  return `${day} ${monthName} ${year}`;
}

/** Shortens "2023-24" to "FY 23-24" or "'23-24" for compact mobile axes. */
export function shortFyLabel(fy: string): string {
  const parts = fy.split('-');
  if (parts.length !== 2 || !parts[0]) return fy;
  return `'${parts[0].slice(2)}-${parts[1]}`;
}

export function unitShortLabel(unit: MonetaryUnit): string {
  if (unit === 'rupees') return '₹ INR';
  if (unit === 'lakhs') return '₹ Lakhs';
  return '₹ Crores';
}

export function axisUnitSuffix(unit: MonetaryUnit): string {
  if (unit === 'rupees') return '';
  if (unit === 'lakhs') return 'L';
  return 'Cr';
}
