import { describe, expect, it } from 'vitest';
import { convertToInr, formatInr, formatPct, fromInrToUnit } from '../units';

describe('units utilities', () => {
  it('converts rupees, lakhs, and crores to exact integer INR without float drift', () => {
    expect(convertToInr(1840000, 'rupees')).toBe(1840000);
    expect(convertToInr(-310000, 'rupees')).toBe(-310000);
    expect(convertToInr(96.4, 'lakhs')).toBe(9640000);
    expect(convertToInr(214.7, 'lakhs')).toBe(21470000);
    expect(convertToInr(-22.6, 'lakhs')).toBe(-2260000);
    expect(convertToInr(6.38, 'crores')).toBe(63800000);
    expect(convertToInr(0.54, 'crores')).toBe(5400000);
    expect(convertToInr(8.91, 'lakhs')).toBe(891000);
    expect(convertToInr(1124.6, 'lakhs')).toBe(112460000);
    expect(convertToInr(1.15, 'lakhs')).toBe(115000);
    expect(convertToInr(-0, 'lakhs')).toBe(0);
  });

  it('throws on non-finite values', () => {
    expect(() => convertToInr(Number.NaN, 'lakhs')).toThrow();
    expect(() => convertToInr(Number.POSITIVE_INFINITY, 'crores')).toThrow();
  });

  it('formats INR using Indian numbering conventions', () => {
    expect(fromInrToUnit(63800000, 'lakhs')).toBe(638);
    expect(fromInrToUnit(63800000, 'crores')).toBe(6.38);
    expect(formatInr(112460000, 'lakhs')).toBe('₹1,124.60 L');
    expect(formatInr(112460000, 'crores')).toBe('₹11.25 Cr');
    expect(formatInr(112460000, 'rupees')).toBe('₹11,24,60,000');
    expect(formatInr(-2260000, 'lakhs')).toBe('−₹22.60 L');
  });

  it('formats percentages safely including null', () => {
    expect(formatPct(null)).toBe('N/A');
    expect(formatPct(8.6419)).toBe('8.64%');
    expect(formatPct(39.66, { signed: true })).toBe('+39.66%');
    expect(formatPct(-98.6, { signed: true })).toBe('−98.60%');
  });
});
