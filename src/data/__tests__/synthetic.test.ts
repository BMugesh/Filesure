import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { analyzeFilingsJson, analyzeParsedDataset } from '../pipeline';

describe('synthetic edge cases & generic detector proofs', () => {
  it('handles malformed JSON safely', () => {
    const res = analyzeFilingsJson('{ broken json');
    expect(res.ingestionStatus).toBe('malformed_json');
    expect(res.counts.rawRecords).toBe(0);
    expect(res.anomalies[0]?.ruleCode).toBe('malformed_json');
  });

  it('handles invalid envelope metadata safely', () => {
    const res = analyzeParsedDataset({ foo: 'bar' });
    expect(res.ingestionStatus).toBe('invalid_metadata');
    expect(res.anomalies[0]?.ruleCode).toBe('invalid_dataset_metadata');
  });

  it('handles empty dataset safely', () => {
    const res = analyzeParsedDataset({ company: 'Empty Co', filings: [] });
    expect(res.ingestionStatus).toBe('empty');
    expect(res.counts.rawRecords).toBe(0);
    expect(res.anomalies[0]?.ruleCode).toBe('empty_dataset');
  });

  it('isolates an invalid record without rejecting the rest of the dataset', () => {
    const res = analyzeParsedDataset({
      company: 'Partial Bad Co',
      filings: [
        {
          id: 'A1',
          form: 'Accounts',
          filed: '2024-10-30',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'A2',
          form: 'Accounts',
          filed: '2025-10-30',
          financial_year: '2024-25',
          unit: 'lakhs',
          revenue: -50, // invalid!
          profit: 5,
        },
        {
          id: 'A3',
          form: 'Future Form X',
          filed: '2025-11-01',
          financial_year: null,
          custom: true,
        },
      ],
    });
    expect(res.counts.rawRecords).toBe(3);
    expect(res.counts.invalidRecords).toBe(1);
    expect(res.counts.unknownFormRecords).toBe(1);
    expect(res.counts.reportedAccountsYears).toBe(1);
    expect(res.anomalies.some((a) => a.ruleCode === 'invalid_financial_value')).toBe(true);
    expect(res.anomalies.some((a) => a.ruleCode === 'unknown_filing_type')).toBe(true);
  });

  it('excludes conflicting duplicate IDs and differing Accounts without revision note', () => {
    const res = analyzeParsedDataset({
      company: 'Conflict Co',
      filings: [
        {
          id: 'C1',
          form: 'Accounts',
          filed: '2023-10-30',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'C1',
          form: 'Accounts',
          filed: '2023-10-30',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 120,
          profit: 12,
        },
        {
          id: 'D1',
          form: 'Accounts',
          filed: '2024-10-30',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 150,
          profit: 15,
        },
        {
          id: 'D2',
          form: 'Accounts',
          filed: '2024-12-01',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 160,
          profit: 14,
          // NO "Revised" note! Must NOT blindly pick D2!
        },
      ],
    });
    expect(res.counts.unresolvedConflicts).toBe(4);
    expect(res.financialYears.find((r) => r.fy === '2022-23')?.status).toBe('conflict_excluded');
    expect(res.financialYears.find((r) => r.fy === '2023-24')?.status).toBe('conflict_excluded');
    expect(res.anomalies.some((a) => a.ruleCode === 'duplicate_conflicting_id')).toBe(true);
    expect(res.anomalies.some((a) => a.ruleCode === 'conflicting_accounts_no_revision_note')).toBe(true);
  });

  it('handles zero revenue margin safely and unpaired loan repayment', () => {
    const res = analyzeParsedDataset({
      company: 'Zero Co',
      filings: [
        {
          id: 'Z1',
          form: 'Accounts',
          filed: '2024-10-30',
          financial_year: '2023-24',
          unit: 'rupees',
          revenue: 0,
          profit: -50000,
        },
        {
          id: 'Z2',
          form: 'Loan repaid',
          filed: '2024-05-01',
          financial_year: null,
          lender: 'Unmatched Bank',
          amount_inr: 500000,
        },
      ],
    });
    expect(res.financialYears[0]?.accounts?.netMarginPct).toBeNull();
    expect(res.governance.loans[0]?.status).toBe('unpaired_repayment');
    expect(res.anomalies.some((a) => a.ruleCode === 'loan_unpaired_event')).toBe(true);
  });

  it('detects anomalies generically even when all filing IDs are renamed', () => {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'filings.json'), 'utf8');
    const renamed = raw
      .replaceAll('S1081', 'X8888')
      .replaceAll('S1239', 'X9999')
      .replaceAll('S1190', 'X7777')
      .replaceAll('S1102', 'X6666');
    const res = analyzeFilingsJson(renamed);
    expect(res.anomalies.some((a) => a.ruleCode === 'duplicate_exact_id' && a.affectedFilingIds.includes('X8888'))).toBe(true);
    expect(res.anomalies.some((a) => a.ruleCode === 'suspected_unit_mismatch' && a.affectedFilingIds.includes('X9999'))).toBe(true);
    expect(res.anomalies.some((a) => a.ruleCode === 'loan_chronological_conflict' && a.affectedFilingIds.includes('X7777'))).toBe(true);
  });
});
