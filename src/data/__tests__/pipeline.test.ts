import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { analyzeFilingsJson } from '../pipeline';

const FILINGS_PATH = path.resolve(process.cwd(), 'filings.json');
const RAW_TEXT = fs.readFileSync(FILINGS_PATH, 'utf8');
const EXPECTED_SHA256 = 'BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C';

describe('regression pipeline on Tarangini Packaging filings.json', () => {
  const analysis = analyzeFilingsJson(RAW_TEXT);

  it('preserves filings.json unmodified and keeps exact raw counts', () => {
    const actualHash = crypto.createHash('sha256').update(RAW_TEXT).digest('hex').toUpperCase();
    expect(actualHash).toBe(EXPECTED_SHA256);
    expect(analysis.metadata.company).toBe('Tarangini Packaging Private Limited');
    expect(analysis.metadata.note).toBe('This company and every figure are made up.');
    expect(analysis.counts.rawRecords).toBe(19);
    expect(analysis.counts.uniqueFilingIds).toBe(18);
    expect(analysis.counts.invalidRecords).toBe(0);
    expect(analysis.counts.unknownFormRecords).toBe(0);
    expect(analysis.counts.duplicateRecordsDropped).toBe(1);
    expect(analysis.counts.supersededRevisions).toBe(1);
    expect(analysis.counts.unresolvedConflicts).toBe(0);
    expect(analysis.counts.financialYearsInSpan).toBe(9);
    expect(analysis.counts.reportedAccountsYears).toBe(8);
    expect(analysis.counts.missingAccountsYears).toBe(1);
    expect(analysis.counts.presentAnnualReturns).toBe(3);
    expect(analysis.counts.missingAnnualReturns).toBe(6);
  });

  it('deduplicates S1081 preferring ISO record while preserving both raw entries', () => {
    const s1081s = analysis.normalizedFilings.filter((f) => f.id === 'S1081');
    expect(s1081s).toHaveLength(2);
    expect(s1081s[0]?.rawFiledDate).toBe('29/10/2019');
    expect(s1081s[0]?.normalizedFiledDate).toBe('2019-10-29');
    expect(s1081s[0]?.resolutionStatus).toBe('duplicate_dropped');
    expect(s1081s[1]?.rawFiledDate).toBe('2019-10-29');
    expect(s1081s[1]?.resolutionStatus).toBe('canonical');
    expect(s1081s[0]?.canonicalRepresentativeIndex).toBe(7);

    const dupAnom = analysis.anomalies.find((a) => a.ruleCode === 'duplicate_exact_id');
    expect(dupAnom?.id).toBe('anom-duplicate_exact_id-S1081');
    expect(dupAnom?.category).toBe('data_error');
  });

  it('selects revised S1171 over superseded S1166 for FY 2021-22 and computes exact delta', () => {
    const s1166 = analysis.normalizedFilings.find((f) => f.id === 'S1166');
    const s1171 = analysis.normalizedFilings.find((f) => f.id === 'S1171');
    expect(s1166?.resolutionStatus).toBe('superseded_revision');
    expect(s1171?.resolutionStatus).toBe('canonical');

    const fy2122 = analysis.financialYears.find((r) => r.fy === '2021-22');
    expect(fy2122?.accounts?.canonicalFilingId).toBe('S1171');
    expect(fy2122?.accounts?.revenueInr).toBe(41_290_000);
    expect(fy2122?.accounts?.profitInr).toBe(2_980_000);
    expect(fy2122?.accounts?.revisionDelta?.revenueDiffInr).toBe(1_000_000);
    expect(fy2122?.accounts?.revisionDelta?.profitDiffInr).toBe(-170_000);
    expect(fy2122?.accounts?.revisionDelta?.daysBetweenFilings).toBe(49);
    expect(analysis.executiveNarrative.cautionBanner).toContain('1 revised filing(s)');
  });

  it('normalizes exact integer INR values and handles missing FY 2020-21 honestly', () => {
    const byFy = new Map(analysis.financialYears.map((r) => [r.fy, r]));
    expect(byFy.get('2016-17')?.accounts?.revenueInr).toBe(1_840_000);
    expect(byFy.get('2016-17')?.accounts?.profitInr).toBe(-310_000);
    expect(byFy.get('2016-17')?.isPartialOperatingYear).toBe(true);
    expect(byFy.get('2016-17')?.operatingDays).toBe(264);

    expect(byFy.get('2017-18')?.accounts?.revenueInr).toBe(9_640_000);
    expect(byFy.get('2018-19')?.accounts?.revenueInr).toBe(21_470_000);
    expect(byFy.get('2019-20')?.accounts?.revenueInr).toBe(19_830_000);
    expect(byFy.get('2019-20')?.accounts?.profitInr).toBe(-2_260_000);

    // Missing FY 2020-21 must not be treated as zero or interpolated
    expect(byFy.get('2020-21')?.status).toBe('missing_accounts');
    expect(byFy.get('2020-21')?.accounts).toBeNull();

    // FY 2021-22 must suppress 1-year YoY and show 2-year bridge
    expect(byFy.get('2021-22')?.comparisons.isTrueYoY).toBe(false);
    expect(byFy.get('2021-22')?.comparisons.yoyRevenuePct).toBeNull();
    expect(byFy.get('2021-22')?.comparisons.gapYears).toBe(2);
    expect(byFy.get('2021-22')?.comparisons.multiYearRevenuePct).toBeCloseTo(108.22, 1);

    expect(byFy.get('2022-23')?.accounts?.revenueInr).toBe(63_800_000);
    expect(byFy.get('2022-23')?.accounts?.profitInr).toBe(5_400_000);
    expect(byFy.get('2024-25')?.accounts?.revenueInr).toBe(112_460_000);
    expect(byFy.get('2024-25')?.accounts?.profitInr).toBe(10_230_000);
  });

  it('flags S1239 suspected unit mismatch without mutating as-filed values', () => {
    const fy2324 = analysis.financialYears.find((r) => r.fy === '2023-24');
    // As-filed remains untouched!
    expect(fy2324?.accounts?.reportedUnit).toBe('lakhs');
    expect(fy2324?.accounts?.revenueInr).toBe(891_000);
    expect(fy2324?.accounts?.profitInr).toBe(77_000);
    expect(fy2324?.accounts?.netMarginPct).toBeCloseTo(8.64, 2);

    // Optional unverified hypothesis identifies "crores"
    expect(fy2324?.suspectedUnitHypothesis?.assumedUnit).toBe('crores');
    expect(fy2324?.suspectedUnitHypothesis?.revenueInr).toBe(89_100_000);
    expect(fy2324?.suspectedUnitHypothesis?.profitInr).toBe(7_700_000);
    expect(fy2324?.suspectedUnitHypothesis?.pctDiffFromGeomMean).toBeCloseTo(5.19, 1);

    const anom = analysis.anomalies.find((a) => a.ruleCode === 'suspected_unit_mismatch');
    expect(anom?.id).toBe('anom-suspected_unit_mismatch-S1239');
    expect(anom?.verificationStatus).toBe('unverified_requires_review');
  });

  it('detects loan chronological conflict, late filing lag baseline, and ID inversions', () => {
    expect(analysis.governance.loans).toHaveLength(1);
    expect(analysis.governance.loans[0]?.status).toBe('conflicting_dates');
    expect(analysis.governance.loans[0]?.daysBetweenRegistrationAndRepayment).toBe(-204);

    expect(analysis.filingLagBaseline.sampleSize).toBe(8);
    expect(analysis.filingLagBaseline.medianDaysAfterFyEnd).toBe(212.5);
    const lateAnom = analysis.anomalies.find((a) => a.ruleCode === 'late_filing_pattern');
    expect(lateAnom?.affectedFilingIds).toEqual(['S1129']);
    expect(lateAnom?.evidence.daysBeyondMedian).toBe(74.5);

    const inversions = analysis.anomalies.filter((a) => a.ruleCode === 'filing_id_sequence_inversion');
    expect(inversions.length).toBeGreaterThanOrEqual(2);
    expect(inversions.some((a) => a.affectedFilingIds.includes('S1190'))).toBe(true);
    expect(inversions.some((a) => a.affectedFilingIds.includes('S1129'))).toBe(true);
  });

  it('derives board composition, share allotment implied price, and chronological timeline', () => {
    expect(analysis.governance.currentKnownDirectors).toEqual(['Meera Joshi', 'Farah Khan']);
    expect(analysis.governance.shareAllotments[0]?.impliedPricePerShareInr).toBe(300);

    // Source ordering preserved verbatim
    expect(analysis.normalizedFilings[0]?.id).toBe('S1001');
    expect(analysis.normalizedFilings[14]?.id).toBe('S1190');
    expect(analysis.normalizedFilings[18]?.id).toBe('S1266');

    // Timeline sorted chronologically by normalized date
    expect(analysis.timeline).toHaveLength(19);
    for (let i = 1; i < analysis.timeline.length; i++) {
      const prev = analysis.timeline[i - 1]!.date!;
      const curr = analysis.timeline[i]!.date!;
      expect(prev <= curr).toBe(true);
    }
    expect(analysis.timeline[0]?.sourceFilingId).toBe('S1001');
    expect(analysis.timeline[analysis.timeline.length - 1]?.sourceFilingId).toBe('S1266');
  });

  it('ensures every anomaly carries all mandatory metadata fields and unique IDs', () => {
    const ids = new Set<string>();
    for (const a of analysis.anomalies) {
      expect(a.id.length).toBeGreaterThan(0);
      expect(ids.has(a.id)).toBe(false);
      ids.add(a.id);
      expect(['data_error', 'warning', 'business_observation']).toContain(a.category);
      expect(['critical', 'high', 'medium', 'low', 'info']).toContain(a.severity);
      expect(a.explanation.length).toBeGreaterThan(10);
      expect(a.detectionReason.length).toBeGreaterThan(5);
      expect(a.handlingDecision.length).toBeGreaterThan(5);
      expect(a.calculationImpact.length).toBeGreaterThan(3);
      expect([
        'verified_from_source',
        'normalized_deterministically',
        'unverified_requires_review',
        'observation',
      ]).toContain(a.verificationStatus);
    }
  });
});
