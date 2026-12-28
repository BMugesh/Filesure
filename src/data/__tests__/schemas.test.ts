import { describe, expect, it } from 'vitest';
import { validateFilingRecord } from '../schemas';

describe('Zod filing schemas', () => {
  it('accepts valid Accounts filing including negative profit and optional note', () => {
    const res = validateFilingRecord({
      id: 'S1129',
      form: 'Accounts',
      filed: '2021-01-12',
      financial_year: '2019-20',
      unit: 'lakhs',
      revenue: 198.3,
      profit: -22.6,
      source_ref: 'custom-meta',
    });
    expect(res.success).toBe(true);
    expect(res.isKnownForm).toBe(true);
    expect(res.extraFields).toEqual(['source_ref']);
    expect(res.typed?.source_ref).toBe('custom-meta');
  });

  it('rejects invalid Accounts financial values and flags financial failure', () => {
    const negRev = validateFilingRecord({
      id: 'S2001',
      form: 'Accounts',
      filed: '2025-10-30',
      financial_year: '2024-25',
      unit: 'lakhs',
      revenue: -10,
      profit: 2,
    });
    expect(negRev.success).toBe(false);
    expect(negRev.hasInvalidFinancialValue).toBe(true);

    const badUnit = validateFilingRecord({
      id: 'S2002',
      form: 'Accounts',
      filed: '2025-10-30',
      financial_year: '2024-25',
      unit: 'millions',
      revenue: 10,
      profit: 2,
    });
    expect(badUnit.success).toBe(false);
    expect(badUnit.hasInvalidFinancialValue).toBe(true);
  });

  it('preserves unknown filing types and extra metadata fields', () => {
    const res = validateFilingRecord({
      id: 'S9999',
      form: 'Auditor change',
      filed: '2024-06-15',
      financial_year: null,
      firm: 'ABC & Co',
    });
    expect(res.success).toBe(true);
    expect(res.isKnownForm).toBe(false);
    expect(res.extraFields).toEqual(['firm']);
    expect(res.typed?.form).toBe('Auditor change');
    expect(res.typed?.firm).toBe('ABC & Co');
  });

  it('flags missing required fields on known forms', () => {
    const res = validateFilingRecord({
      id: 'S3000',
      form: 'Loan registered',
      filed: '2020-01-20',
      financial_year: null,
    });
    expect(res.success).toBe(false);
    expect(res.errors.some((e) => e.includes('lender'))).toBe(true);
    expect(res.errors.some((e) => e.includes('amount_inr'))).toBe(true);
  });
});
