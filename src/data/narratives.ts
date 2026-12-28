import type { MetricsOutput } from './metrics';
import type {
  AnomalyRecord,
  ExecutiveNarrative,
  MonetaryUnit,
  TimelineEvent,
  YearNarrative,
} from './types';
import { formatInr, formatPct } from './units';

export function buildExecutiveNarrative(
  companyName: string | null,
  metrics: Pick<MetricsOutput, 'financialYears' | 'longHorizonMetrics' | 'governance'>,
  anomalies: AnomalyRecord[],
  displayUnit: MonetaryUnit = 'lakhs',
): ExecutiveNarrative {
  const reported = metrics.financialYears.filter((fy) => fy.status === 'reported' && fy.accounts);
  const first = reported[0] ?? null;
  const latest = reported[reported.length - 1] ?? null;
  const missingFys = metrics.financialYears.filter((fy) => fy.status === 'missing_accounts');
  const criticalErrors = anomalies.filter(
    (a) => a.category === 'data_error' && a.severity === 'critical',
  );
  const unitSuspects = metrics.financialYears.filter((fy) => fy.suspectedUnitHypothesis !== null);
  const revisions = metrics.financialYears.filter((fy) => Boolean(fy.accounts?.revisionDelta));

  const displayName = companyName ?? 'This company';
  const bullets: ExecutiveNarrative['bullets'] = [];

  if (first?.accounts && latest?.accounts) {
    const mult = metrics.longHorizonMetrics.startToLatest?.revenueMultiple;
    const cagr = metrics.longHorizonMetrics.firstFullYearToLatest?.revenueCagrPct;
    const sourceIds = [
      ...new Set([first.accounts.canonicalFilingId, latest.accounts.canonicalFilingId]),
    ];
    bullets.push({
      text: `Across reported Accounts from FY ${first.fy} to FY ${latest.fy}, revenue rose from ${formatInr(first.accounts.revenueInr, displayUnit)} to ${formatInr(latest.accounts.revenueInr, displayUnit)}${mult ? ` (${mult.toFixed(1)}×)` : ''}${cagr ? ` — ${formatPct(cagr)} CAGR from first full year` : ''}. Latest net profit is ${formatInr(latest.accounts.profitInr, displayUnit)} (${formatPct(latest.accounts.netMarginPct)} margin).`,
      sourceFilingIds: sourceIds,
    });
  }

  const lossYears = reported.filter((r) => (r.accounts?.profitInr ?? 0) < 0);
  if (lossYears.length > 0) {
    bullets.push({
      text: `Net losses were recorded in ${lossYears.map((l) => `FY ${l.fy} (${formatInr(l.accounts!.profitInr, displayUnit)})`).join(' and ')}.`,
      sourceFilingIds: lossYears.map((l) => l.accounts!.canonicalFilingId),
    });
  }

  if (metrics.longHorizonMetrics.latestCleanTwoYearBridge) {
    const b = metrics.longHorizonMetrics.latestCleanTwoYearBridge;
    const fromRow = metrics.financialYears.find((r) => r.fy === b.fromFy);
    bullets.push({
      text: `Bypassing the suspected FY ${unitSuspects[0]?.fy ?? ''} unit anomaly, the 2-year bridge from FY ${b.fromFy} to FY ${b.toFy} shows ${formatPct(b.revenuePct, { signed: true })} revenue growth (${formatPct(b.revenueCagrPct)} CAGR) and ${formatPct(b.profitPct, { signed: true })} profit growth.`,
      sourceFilingIds: [
        fromRow?.accounts?.canonicalFilingId,
        latest?.accounts?.canonicalFilingId,
      ].filter((x): x is string => Boolean(x)),
    });
  }

  if (metrics.governance.currentKnownDirectors.length > 0 || metrics.governance.loans.length > 0) {
    const loanNote = metrics.governance.loans.some((l) => l.status === 'conflicting_dates')
      ? ' Sample Bank loan status is unverified due to conflicting filing dates.'
      : '';
    bullets.push({
      text: `Latest derived board: ${metrics.governance.currentKnownDirectors.join(', ') || 'none recorded'}.${loanNote}`,
      sourceFilingIds: [
        ...(metrics.governance.incorporation?.filingId ? [metrics.governance.incorporation.filingId] : []),
        ...metrics.governance.loans.flatMap((l) =>
          [l.registered?.filingId, l.repaid?.filingId].filter((x): x is string => Boolean(x)),
        ),
      ],
    });
  }

  const cautionParts: string[] = [];
  if (unitSuspects.length > 0) {
    cautionParts.push(`suspected unit mismatch in FY ${unitSuspects.map((u) => u.fy).join(', ')}`);
  }
  if (criticalErrors.length > 0) {
    cautionParts.push(`${criticalErrors.length} critical data error(s)`);
  }
  if (missingFys.length > 0) {
    cautionParts.push(`missing Accounts for FY ${missingFys.map((m) => m.fy).join(', ')}`);
  }
  if (revisions.length > 0) {
    cautionParts.push(`${revisions.length} revised filing(s)`);
  }

  return {
    headline:
      latest?.accounts && first?.accounts
        ? `${displayName} grew from ${formatInr(first.accounts.revenueInr, displayUnit)} (${first.fy}) to ${formatInr(latest.accounts.revenueInr, displayUnit)} (${latest.fy}) — with important filing caveats.`
        : `${displayName} corporate filing intelligence summary.`,
    bullets,
    cautionBanner:
      cautionParts.length > 0 ? `Review before citing totals: ${cautionParts.join(' · ')}.` : null,
  };
}

export function buildNarratives(
  companyName: string | null,
  metrics: MetricsOutput,
  anomalies: AnomalyRecord[],
  timeline: TimelineEvent[],
): { executiveNarrative: ExecutiveNarrative; yearNarratives: YearNarrative[] } {
  const executiveNarrative = buildExecutiveNarrative(companyName, metrics, anomalies, 'lakhs');

  // Year-by-year grounded narratives
  const yearNarratives: YearNarrative[] = metrics.financialYears.map((fyRow) => {
    const fyEvents = timeline.filter((e) => e.fy === fyRow.fy);
    const sourceFilingIds = [
      ...new Set(
        fyEvents
          .map((e) => e.sourceFilingId)
          .filter((x): x is string => x !== null),
      ),
    ];
    const highlights: string[] = [];

    if (fyRow.status === 'missing_accounts') {
      if (fyEvents.length > 0) {
        highlights.push(
          `Non-financial filings recorded in this FY: ${fyEvents.map((e) => e.title).join('; ')}.`,
        );
      }
      return {
        fy: fyRow.fy,
        headline: 'Accounts & Annual Return missing',
        summary: `No Accounts or Annual Return filing is present for FY ${fyRow.fy}. Missing filings do not confirm inactivity${fyEvents.length > 0 ? ' — corporate events were still filed this year' : ''}.`,
        highlights,
        sourceFilingIds,
      };
    }

    if (fyRow.status === 'conflict_excluded') {
      return {
        fy: fyRow.fy,
        headline: 'Conflicting Accounts excluded pending review',
        summary: `Multiple conflicting Accounts filings exist for FY ${fyRow.fy} without unambiguous revision evidence. Excluded from canonical calculations.`,
        highlights,
        sourceFilingIds,
      };
    }

    const acc = fyRow.accounts!;
    const marginStr = formatPct(acc.netMarginPct);
    let summary = `Reported revenue of ${formatInr(acc.revenueInr, 'lakhs')} and net ${acc.profitInr < 0 ? 'loss' : 'profit'} of ${formatInr(acc.profitInr, 'lakhs')} (${marginStr} margin) from ${acc.canonicalFilingId} (raw unit: ${acc.reportedUnit}).`;

    if (fyRow.isPartialOperatingYear) {
      highlights.push(
        `Partial first operating year (${fyRow.operatingDays ?? '?'} inclusive calendar days).`,
      );
    }
    if (fyRow.comparisons.isTrueYoY && fyRow.comparisons.yoyRevenuePct !== null) {
      highlights.push(
        `YoY revenue ${formatPct(fyRow.comparisons.yoyRevenuePct, { signed: true })} vs FY ${fyRow.comparisons.priorFyWithData}${fyRow.comparisons.comparisonWarning ? ' (see caution)' : ''}.`,
      );
    } else if (!fyRow.comparisons.isTrueYoY && fyRow.comparisons.gapYears && fyRow.comparisons.gapYears > 1) {
      highlights.push(
        `${fyRow.comparisons.gapYears}-year change vs FY ${fyRow.comparisons.priorFyWithData}: ${formatPct(fyRow.comparisons.multiYearRevenuePct, { signed: true })} revenue (${formatPct(fyRow.comparisons.multiYearRevenueCagrPct)} CAGR). 1-year YoY suppressed.`,
      );
    }
    if (acc.revisionDelta) {
      highlights.push(
        `Revised from ${acc.revisionDelta.previousFilingId}: rev ${formatInr(acc.revisionDelta.revenueDiffInr, 'lakhs')}, profit ${formatInr(acc.revisionDelta.profitDiffInr, 'lakhs')}.`,
      );
    }
    if (fyRow.suspectedUnitHypothesis) {
      highlights.push(
        `Suspected unit mismatch — hypothetical "${fyRow.suspectedUnitHypothesis.assumedUnit}" reading equals ${formatInr(fyRow.suspectedUnitHypothesis.revenueInr, 'lakhs')} (unverified).`,
      );
    }
    if (fyRow.annualReturn) {
      highlights.push(`Annual return ${fyRow.annualReturn.filingId}: ${fyRow.annualReturn.shareholders} shareholders.`);
    }

    const headline = fyRow.suspectedUnitHypothesis
      ? `Suspected unit anomaly — ${formatInr(acc.revenueInr, 'lakhs')} as filed`
      : acc.profitInr < 0
        ? `Net loss of ${formatInr(acc.profitInr, 'lakhs')}`
        : `${formatInr(acc.revenueInr, 'lakhs')} revenue · ${formatInr(acc.profitInr, 'lakhs')} profit`;

    return {
      fy: fyRow.fy,
      headline,
      summary,
      highlights,
      sourceFilingIds,
    };
  });

  return { executiveNarrative, yearNarratives };
}
