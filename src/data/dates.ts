import type { DateFormatDetected } from './types';

export interface ParsedDateResult {
  raw: string | null;
  normalized: string | null; // YYYY-MM-DD
  format: DateFormatDetected;
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DMY_SLASH_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const FY_RE = /^(\d{4})-(\d{2})$/;

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1800 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function parseFilingDate(raw: unknown): ParsedDateResult {
  if (typeof raw !== 'string') {
    return { raw: null, normalized: null, format: 'invalid' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { raw: trimmed, normalized: null, format: 'invalid' };
  }

  const isoMatch = ISO_DATE_RE.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (isValidCalendarDate(year, month, day)) {
      return { raw: trimmed, normalized: `${year}-${pad2(month)}-${pad2(day)}`, format: 'iso' };
    }
    return { raw: trimmed, normalized: null, format: 'invalid' };
  }

  const dmyMatch = DMY_SLASH_RE.exec(trimmed);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (isValidCalendarDate(year, month, day)) {
      return { raw: trimmed, normalized: `${year}-${pad2(month)}-${pad2(day)}`, format: 'dmy_slash' };
    }
    return { raw: trimmed, normalized: null, format: 'invalid' };
  }

  return { raw: trimmed, normalized: null, format: 'invalid' };
}

export function parseFinancialYearStart(fy: string): number | null {
  const match = FY_RE.exec(fy.trim());
  if (!match) {
    return null;
  }
  const startYear = Number(match[1]);
  const endTwoDigits = Number(match[2]);
  if ((startYear + 1) % 100 !== endTwoDigits) {
    return null;
  }
  return startYear;
}

export function isValidFinancialYear(fy: string | null): boolean {
  if (!fy) return false;
  return parseFinancialYearStart(fy) !== null;
}

export function formatFinancialYear(startYear: number): string {
  const endTwoDigits = (startYear + 1) % 100;
  return `${startYear}-${pad2(endTwoDigits)}`;
}

/**
 * Derives Indian Financial Year (April 1 – March 31) from an ISO date string.
 * Example: "2019-03-31" -> "2018-19", "2019-04-01" -> "2019-20".
 */
export function deriveIndianFyFromIsoDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const match = ISO_DATE_RE.exec(isoDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const startYear = month >= 4 ? year : year - 1;
  return formatFinancialYear(startYear);
}

export function fyEndDateIso(fy: string): string | null {
  const startYear = parseFinancialYearStart(fy);
  if (startYear === null) return null;
  return `${startYear + 1}-03-31`;
}

export function fyStartDateIso(fy: string): string | null {
  const startYear = parseFinancialYearStart(fy);
  if (startYear === null) return null;
  return `${startYear}-04-01`;
}

/**
 * Computes exact whole calendar days (toIso - fromIso).
 */
export function diffDaysIso(fromIso: string | null, toIso: string | null): number | null {
  if (!fromIso || !toIso) return null;
  const m1 = ISO_DATE_RE.exec(fromIso);
  const m2 = ISO_DATE_RE.exec(toIso);
  if (!m1 || !m2) return null;
  const d1 = Date.UTC(Number(m1[1]), Number(m1[2]) - 1, Number(m1[3]));
  const d2 = Date.UTC(Number(m2[1]), Number(m2[2]) - 1, Number(m2[3]));
  return Math.round((d2 - d1) / 86_400_000);
}

export function parseNumericFilingId(id: string | null): number | null {
  if (!id) return null;
  const match = /(\d+)$/.exec(id.trim());
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isSafeInteger(num) ? num : null;
}

export function buildContinuousFyRange(fys: string[]): string[] {
  const starts = fys
    .map(parseFinancialYearStart)
    .filter((y): y is number => y !== null);
  if (starts.length === 0) return [];
  const minYear = Math.min(...starts);
  const maxYear = Math.max(...starts);
  const range: string[] = [];
  for (let y = minYear; y <= maxYear; y++) {
    range.push(formatFinancialYear(y));
  }
  return range;
}

export function computeMedian(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid] ?? null;
  }
  const low = sorted[mid - 1];
  const high = sorted[mid];
  if (low === undefined || high === undefined) return null;
  return (low + high) / 2;
}
