import { describe, expect, it } from 'vitest';
import {
  buildContinuousFyRange,
  computeMedian,
  deriveIndianFyFromIsoDate,
  diffDaysIso,
  fyEndDateIso,
  isValidFinancialYear,
  parseFilingDate,
  parseFinancialYearStart,
  parseNumericFilingId,
} from '../dates';

describe('dates utilities', () => {
  it('parses ISO YYYY-MM-DD dates strictly', () => {
    expect(parseFilingDate('2019-10-29')).toEqual({
      raw: '2019-10-29',
      normalized: '2019-10-29',
      format: 'iso',
    });
    expect(parseFilingDate('2020-02-29').normalized).toBe('2020-02-29');
    expect(parseFilingDate('2021-02-29')).toEqual({
      raw: '2021-02-29',
      normalized: null,
      format: 'invalid',
    });
  });

  it('parses DD/MM/YYYY dates and rejects impossible calendar dates', () => {
    expect(parseFilingDate('29/10/2019')).toEqual({
      raw: '29/10/2019',
      normalized: '2019-10-29',
      format: 'dmy_slash',
    });
    expect(parseFilingDate('31/02/2020').format).toBe('invalid');
    expect(parseFilingDate('15/13/2020').format).toBe('invalid');
    expect(parseFilingDate('not-a-date').format).toBe('invalid');
    expect(parseFilingDate(null)).toEqual({ raw: null, normalized: null, format: 'invalid' });
  });

  it('derives Indian financial year boundaries accurately (Apr 1 - Mar 31)', () => {
    expect(deriveIndianFyFromIsoDate('2019-03-31')).toBe('2018-19');
    expect(deriveIndianFyFromIsoDate('2019-04-01')).toBe('2019-20');
    expect(deriveIndianFyFromIsoDate('2016-07-11')).toBe('2016-17');
    expect(deriveIndianFyFromIsoDate('2021-01-12')).toBe('2020-21');
    expect(deriveIndianFyFromIsoDate(null)).toBeNull();
  });

  it('validates and parses financial year strings', () => {
    expect(isValidFinancialYear('2023-24')).toBe(true);
    expect(isValidFinancialYear('1999-00')).toBe(true);
    expect(isValidFinancialYear('2023-25')).toBe(false);
    expect(isValidFinancialYear('2023')).toBe(false);
    expect(parseFinancialYearStart('2024-25')).toBe(2024);
    expect(fyEndDateIso('2019-20')).toBe('2020-03-31');
  });

  it('computes exact calendar day differences and continuous FY ranges', () => {
    expect(diffDaysIso('2020-01-20', '2019-06-30')).toBe(-204);
    expect(diffDaysIso('2020-03-31', '2021-01-12')).toBe(287);
    expect(diffDaysIso('2022-10-27', '2022-12-15')).toBe(49);
    expect(buildContinuousFyRange(['2016-17', '2019-20', '2021-22'])).toEqual([
      '2016-17',
      '2017-18',
      '2018-19',
      '2019-20',
      '2020-21',
      '2021-22',
    ]);
  });

  it('computes medians and numeric filing IDs', () => {
    expect(computeMedian([210, 211, 212, 212, 213, 213, 213])).toBe(212);
    expect(computeMedian([10, 20])).toBe(15);
    expect(computeMedian([])).toBeNull();
    expect(parseNumericFilingId('S1081')).toBe(1081);
    expect(parseNumericFilingId('NO-DIGITS')).toBeNull();
  });
});
