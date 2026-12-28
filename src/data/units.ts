import type { MonetaryUnit } from './types';

export const UNIT_TO_INR_MULTIPLIER: Record<MonetaryUnit, number> = {
  rupees: 1,
  lakhs: 100_000,
  crores: 10_000_000,
};

export const ALL_MONETARY_UNITS: readonly MonetaryUnit[] = ['rupees', 'lakhs', 'crores'];

/**
 * Converts a finite numeric amount in the specified Indian unit to exact integer INR.
 * Uses string-based decimal scaling where possible to prevent IEEE-754 drift
 * (e.g., 6.38 * 10_000_000 or 1.15 * 100_000).
 */
export function convertToInr(value: number, unit: MonetaryUnit): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Cannot convert non-finite monetary value: ${value}`);
  }
  const multiplier = UNIT_TO_INR_MULTIPLIER[unit];
  const zeros = Math.round(Math.log10(multiplier));

  const isNegative = value < 0;
  const absStr = Math.abs(value).toString();

  // Scientific notation fallback (very small/large values)
  if (absStr.includes('e') || absStr.includes('E')) {
    return Math.round(value * multiplier);
  }

  const [intPart = '0', fracPart = ''] = absStr.split('.');
  const padded = fracPart.padEnd(zeros, '0');
  const wholeDigits = intPart + padded.slice(0, zeros);
  const remainderDigits = padded.slice(zeros);

  let result = Number(wholeDigits);
  if (remainderDigits.length > 0 && Number(`0.${remainderDigits}`) >= 0.5) {
    result += 1;
  }

  const signed = isNegative ? -result : result;
  return Object.is(signed, -0) ? 0 : signed;
}

export function fromInrToUnit(inr: number, unit: MonetaryUnit): number {
  return inr / UNIT_TO_INR_MULTIPLIER[unit];
}

export function formatInr(
  inr: number,
  displayUnit: MonetaryUnit = 'lakhs',
  options?: { decimals?: number; includeUnitLabel?: boolean },
): string {
  const includeLabel = options?.includeUnitLabel ?? true;
  const isNeg = inr < 0;
  const sign = isNeg ? '−' : '';
  const absInr = Math.abs(inr);

  if (displayUnit === 'rupees') {
    const formatted = Math.round(absInr).toLocaleString('en-IN');
    return `${sign}₹${formatted}`;
  }

  const decimals = options?.decimals ?? 2;
  const scaled = absInr / UNIT_TO_INR_MULTIPLIER[displayUnit];
  const formatted = scaled.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  if (!includeLabel) {
    return `${sign}₹${formatted}`;
  }
  const suffix = displayUnit === 'lakhs' ? ' L' : ' Cr';
  return `${sign}₹${formatted}${suffix}`;
}

export function formatPct(value: number | null, options?: { signed?: boolean; decimals?: number }): string {
  if (value === null || !Number.isFinite(value)) return 'N/A';
  const decimals = options?.decimals ?? 2;
  const signed = options?.signed ?? false;
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : '';
  return `${sign}${Math.abs(value).toFixed(decimals)}%`;
}
