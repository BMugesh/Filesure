import { describe, expect, it } from 'vitest';
import { slugifyCompanyFilename } from '../../utils/download';
import { analyzeFilingsJson, analyzeParsedDataset } from '../pipeline';

describe('QA edge-case stress tests', () => {
  it('handles empty string and whitespace-only JSON safely', () => {
    expect(analyzeFilingsJson('').ingestionStatus).toBe('malformed_json');
    expect(analyzeFilingsJson('   \n  ').ingestionStatus).toBe('malformed_json');
  });

  it('handles missing or blank company metadata safely', () => {
    expect(analyzeParsedDataset({ filings: [] }).ingestionStatus).toBe('invalid_metadata');
    expect(analyzeParsedDataset({ company: '   ', filings: [] }).ingestionStatus).toBe(
      'invalid_metadata',
    );
    expect(analyzeParsedDataset({ company: 'No Filings Key Co' }).ingestionStatus).toBe(
      'invalid_metadata',
    );
  });

  it('handles null fields and invalid dates without crashing', () => {
    const res = analyzeParsedDataset({
      company: 'Null & Bad Dates Co',
      filings: [
        {
          id: null,
          form: 'Incorporation',
          filed: null,
          financial_year: null,
          directors: ['A'],
          capital_inr: 100000,
        },
        {
          id: 'B1',
          form: 'Accounts',
          filed: '32/13/2020',
          financial_year: null,
          unit: 'lakhs',
          revenue: null,
          profit: null,
        },
        {
          id: 'B2',
          form: 'Auditor note',
          filed: '2021-02-29',
          financial_year: null,
        },
        {
          id: 'B3',
          form: 'Accounts',
          filed: '2023-10-30',
          financial_year: '2022-23',
          unit: 'lakhs',
          revenue: 50,
          profit: 5,
        },
      ],
    });

    expect(res.counts.rawRecords).toBe(4);
    expect(res.counts.invalidRecords).toBe(2);
    expect(res.counts.unknownFormRecords).toBe(1);
    expect(res.counts.reportedAccountsYears).toBe(1);
    expect(res.anomalies.some((a) => a.ruleCode === 'invalid_date')).toBe(true);
    expect(res.anomalies.some((a) => a.ruleCode === 'invalid_financial_value')).toBe(true);
  });

  it('handles very long company names and unusual financial magnitudes cleanly', () => {
    const longName =
      'Sri Tarangini Corrugated Packaging and Sustainable Industrial Containers Manufacturing Private Limited (India)';
    const res = analyzeParsedDataset({
      company: longName,
      filings: [
        {
          id: 'L1',
          form: 'Accounts',
          filed: '2023-10-30',
          financial_year: '2022-23',
          unit: 'crores',
          revenue: 99999,
          profit: -12000,
        },
        {
          id: 'L2',
          form: 'Accounts',
          filed: '2024-10-30',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 0.0001,
          profit: 0,
        },
      ],
    });

    expect(res.metadata.company).toBe(longName);
    expect(res.financialYears[0]?.accounts?.revenueInr).toBe(999_990_000_000);
    expect(res.financialYears[0]?.accounts?.profitInr).toBe(-120_000_000_000);
    expect(res.financialYears[1]?.accounts?.revenueInr).toBe(10);
    expect(slugifyCompanyFilename(longName).endsWith('-original-filings.json')).toBe(true);
  });

  it('handles conflicting revision dates (same-day tie among two Revised filings)', () => {
    const res = analyzeParsedDataset({
      company: 'Tie Co',
      filings: [
        {
          id: 'T1',
          form: 'Accounts',
          filed: '2024-12-01',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
          note: 'Revised',
        },
        {
          id: 'T2',
          form: 'Accounts',
          filed: '2024-12-01',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 105,
          profit: 9,
          note: 'Revised',
        },
      ],
    });
    expect(res.financialYears[0]?.status).toBe('conflict_excluded');
    expect(res.counts.unresolvedConflicts).toBe(2);
  });

  it('handles a long filing history (60 records across 15 FYs) deterministically', () => {
    const filings: Array<Record<string, unknown>> = [];
    for (let i = 0; i < 15; i++) {
      const y = 2010 + i;
      const fy = `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
      filings.push(
        {
          id: `S${1000 + i * 4}`,
          form: 'Accounts',
          filed: `${y + 1}-10-28`,
          financial_year: fy,
          unit: 'lakhs',
          revenue: 100 + i * 15,
          profit: 8 + i * 2,
        },
        {
          id: `S${1001 + i * 4}`,
          form: 'Annual return',
          filed: `${y + 1}-11-27`,
          financial_year: fy,
          shareholders: 2 + (i % 4),
        },
        {
          id: `S${1002 + i * 4}`,
          form: 'Director joined',
          filed: `${y}-05-10`,
          financial_year: null,
          name: `Dir Join ${i}`,
        },
        {
          id: `S${1003 + i * 4}`,
          form: 'Director left',
          filed: `${y}-05-10`,
          financial_year: null,
          name: `Dir Left ${i}`,
        },
      );
    }
    const res = analyzeParsedDataset({ company: 'Long History Ltd', filings });
    expect(res.counts.rawRecords).toBe(60);
    expect(res.counts.financialYearsInSpan).toBe(15);
    expect(res.counts.reportedAccountsYears).toBe(15);
    expect(res.counts.missingAnnualReturns).toBe(0);
    expect(res.timeline).toHaveLength(60);
  });
});
