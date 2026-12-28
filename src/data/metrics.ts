import {
  buildContinuousFyRange,
  computeMedian,
  diffDaysIso,
  fyEndDateIso,
  parseFinancialYearStart,
} from './dates';
import type { DedupeResult } from './dedupe';
import type {
  DirectorTenureEvent,
  FilingLagBaseline,
  FinancialYearResult,
  GovernanceSummary,
  HypothesisPreview,
  IncorporationFiling,
  LoanLifecycle,
  LoanRegisteredFiling,
  LoanRepaidFiling,
  LongHorizonMetrics,
  MonetaryUnit,
  NormalizedFiling,
  ShareAllotmentFiling,
  ShareAllotmentSummary,
} from './types';
import { ALL_MONETARY_UNITS, convertToInr, formatInr } from './units';

export interface MetricsOutput {
  financialYears: FinancialYearResult[];
  filingLagBaseline: FilingLagBaseline;
  longHorizonMetrics: LongHorizonMetrics;
  governance: GovernanceSummary;
}

function safeMarginPct(profitInr: number, revenueInr: number): number | null {
  if (revenueInr === 0) return null;
  return (profitInr / revenueInr) * 100;
}

function safePctChange(prev: number, curr: number): number | null {
  if (prev === 0) return null;
  return ((curr - prev) / Math.abs(prev)) * 100;
}

function safeCagrPct(startVal: number, endVal: number, years: number): number | null {
  if (years <= 0 || startVal <= 0 || endVal <= 0) return null;
  return (Math.pow(endVal / startVal, 1 / years) - 1) * 100;
}

function computeUnitMismatchHypothesis(
  current: FinancialYearResult,
  prev: FinancialYearResult,
  next: FinancialYearResult,
): HypothesisPreview | null {
  if (!current.accounts || !prev.accounts || !next.accounts) return null;
  const currRev = current.accounts.revenueInr;
  const prevRev = prev.accounts.revenueInr;
  const nextRev = next.accounts.revenueInr;
  if (currRev <= 0 || prevRev <= 0 || nextRev <= 0) return null;

  const geomMean = Math.sqrt(prevRev * nextRev);
  const rawRatio = Math.max(geomMean / currRev, currRev / geomMean);

  // Only examine strong order-of-magnitude discontinuities (>= 25x)
  if (rawRatio < 25) return null;

  const currMargin = current.accounts.netMarginPct;
  const prevMargin = prev.accounts.netMarginPct;
  const nextMargin = next.accounts.netMarginPct;
  const neighborMarginAvg =
    prevMargin !== null && nextMargin !== null ? (prevMargin + nextMargin) / 2 : null;
  const marginDiff =
    currMargin !== null && neighborMarginAvg !== null
      ? Math.abs(currMargin - neighborMarginAvg)
      : null;

  // Test alternate standard Indian units
  for (const candidateUnit of ALL_MONETARY_UNITS) {
    if (candidateUnit === current.accounts.reportedUnit) continue;
    const hypRevInr = convertToInr(current.accounts.reportedRevenue, candidateUnit);
    const hypProfInr = convertToInr(current.accounts.reportedProfit, candidateUnit);
    if (hypRevInr <= 0) continue;

    const fitRatio = hypRevInr / geomMean;
    const marginConsistent = marginDiff === null || marginDiff <= 5;
    if (fitRatio >= 0.5 && fitRatio <= 2.0 && marginConsistent) {
      const pctDiffFromGeomMean = ((hypRevInr - geomMean) / geomMean) * 100;
      const ratioVsAsFiled = geomMean / currRev;
      return {
        label: `Unverified "${candidateUnit}" reading (${formatInr(hypRevInr, 'lakhs')} rev)`,
        disclaimer:
          'Analytical hypothesis only — NOT a verified source correction. Original as-filed values remain unchanged.',
        assumedUnit: candidateUnit,
        revenueInr: hypRevInr,
        profitInr: hypProfInr,
        netMarginPct: safeMarginPct(hypProfInr, hypRevInr),
        neighborGeometricMeanInr: geomMean,
        ratioVsAsFiled,
        pctDiffFromGeomMean,
      };
    }
  }

  return null;
}

export function computeMetrics(
  filings: NormalizedFiling[],
  dedupe: DedupeResult,
): MetricsOutput {
  // Identify incorporation event (first valid canonical Incorporation filing)
  const incorporationFiling = filings.find(
    (f) => f.form === 'Incorporation' && f.resolutionStatus === 'canonical' && f.typed !== null,
  );
  const incTyped = incorporationFiling?.typed as IncorporationFiling | undefined;

  // Collect all FYs present across Accounts, Annual returns, conflicts, and incorporation
  const fyCandidates: string[] = [];
  for (const f of filings) {
    if (f.resolutionStatus === 'invalid_schema') continue;
    if (f.form === 'Accounts' || f.form === 'Annual return') {
      if (f.isReportedFyValid && f.reportedFy) fyCandidates.push(f.reportedFy);
    } else if (f.form === 'Incorporation' && f.derivedFyFromFiledDate) {
      fyCandidates.push(f.derivedFyFromFiledDate);
    } else if (f.effectiveFy) {
      fyCandidates.push(f.effectiveFy);
    }
  }

  const continuousFys = buildContinuousFyRange(fyCandidates);

  // Map canonical Accounts & Annual returns per FY
  const canonicalAccountsByFy = new Map<string, NormalizedFiling>();
  const initialAccountsByFy = new Map<string, NormalizedFiling>();
  const annualReturnsByFy = new Map<string, NormalizedFiling>();

  for (const f of filings) {
    if (f.form === 'Accounts' && f.isReportedFyValid && f.reportedFy) {
      if (f.resolutionStatus === 'canonical' && f.normalizedFinancials) {
        canonicalAccountsByFy.set(f.reportedFy, f);
      }
      // Track earliest non-duplicate, non-invalid filing per FY for filing-lag baseline
      if (
        f.resolutionStatus !== 'duplicate_dropped' &&
        f.resolutionStatus !== 'invalid_schema' &&
        f.normalizedFiledDate
      ) {
        const existing = initialAccountsByFy.get(f.reportedFy);
        if (
          !existing ||
          (existing.normalizedFiledDate && f.normalizedFiledDate < existing.normalizedFiledDate)
        ) {
          initialAccountsByFy.set(f.reportedFy, f);
        }
      }
    }
    if (
      f.form === 'Annual return' &&
      f.resolutionStatus === 'canonical' &&
      f.isReportedFyValid &&
      f.reportedFy &&
      f.typed !== null
    ) {
      annualReturnsByFy.set(f.reportedFy, f);
    }
  }

  // Build initial FinancialYearResult array
  const financialYears: FinancialYearResult[] = continuousFys.map((fy) => {
    const conflicts = dedupe.conflictingRawIndicesByFy.get(fy) ?? [];
    const acc = canonicalAccountsByFy.get(fy);
    const ar = annualReturnsByFy.get(fy);
    const isIncFy =
      incorporationFiling?.derivedFyFromFiledDate === fy &&
      incorporationFiling.normalizedFiledDate !== null;
    const fyEnd = fyEndDateIso(fy);
    const operatingDays =
      isIncFy && fyEnd && incorporationFiling.normalizedFiledDate
        ? (diffDaysIso(incorporationFiling.normalizedFiledDate, fyEnd) ?? 0) + 1
        : null;
    const isPartialOperatingYear =
      isIncFy && operatingDays !== null && operatingDays > 0 && operatingDays < 365;

    let status: FinancialYearResult['status'] = 'missing_accounts';
    if (conflicts.length > 0 && !acc) {
      status = 'conflict_excluded';
    } else if (acc?.normalizedFinancials) {
      status = 'reported';
    }

    const accounts =
      acc && acc.normalizedFinancials
        ? {
            canonicalFilingId: acc.id ?? `idx-${acc.rawIndex}`,
            canonicalRawIndex: acc.rawIndex,
            filedDate: acc.normalizedFiledDate,
            rawFiledDate: acc.rawFiledDate,
            dateFormat: acc.dateFormat,
            supersededFilingIds: dedupe.supersededIdsByCanonicalIndex.get(acc.rawIndex) ?? [],
            duplicateRawIndices: dedupe.duplicateIndicesByCanonicalIndex.get(acc.rawIndex) ?? [],
            reportedUnit: acc.normalizedFinancials.reportedUnit as MonetaryUnit,
            reportedRevenue: acc.normalizedFinancials.reportedRevenue,
            reportedProfit: acc.normalizedFinancials.reportedProfit,
            revenueInr: acc.normalizedFinancials.revenueInr,
            profitInr: acc.normalizedFinancials.profitInr,
            netMarginPct: safeMarginPct(
              acc.normalizedFinancials.profitInr,
              acc.normalizedFinancials.revenueInr,
            ),
            filingLagDaysFromFyEnd: diffDaysIso(fyEnd, acc.normalizedFiledDate),
            isRevised: acc.normalizedFinancials.isRevised,
            note: acc.normalizedFinancials.note,
            revisionDelta: dedupe.revisionDeltasByCanonicalIndex.get(acc.rawIndex) ?? null,
          }
        : null;

    const annualReturn =
      ar && ar.typed && ar.typed.form === 'Annual return'
        ? {
            filingId: ar.id ?? `idx-${ar.rawIndex}`,
            rawIndex: ar.rawIndex,
            shareholders: (ar.typed as { shareholders: number }).shareholders,
            filedDate: ar.normalizedFiledDate,
          }
        : null;

    return {
      fy,
      status,
      isPartialOperatingYear,
      operatingDays,
      accounts,
      conflictingRawIndices: conflicts,
      comparisons: {
        priorFyWithData: null,
        gapYears: null,
        isTrueYoY: false,
        yoyRevenuePct: null,
        yoyProfitDiffInr: null,
        yoyProfitPct: null,
        multiYearRevenuePct: null,
        multiYearRevenueCagrPct: null,
        multiYearProfitDiffInr: null,
        comparisonWarning: null,
      },
      annualReturn,
      suspectedUnitHypothesis: null,
      anomalyIds: [],
    };
  });

  // Compute filing-lag baseline from initial (non-revised) Accounts filings
  const initialLags: number[] = [];
  for (const [fy, filing] of initialAccountsByFy.entries()) {
    const endIso = fyEndDateIso(fy);
    const lag = diffDaysIso(endIso, filing.normalizedFiledDate);
    if (lag !== null && lag >= 0) {
      initialLags.push(lag);
    }
  }
  // Robust baseline: exclude extreme upper outliers? Use median directly (median is already outlier-resistant!)
  const sortedLags = [...initialLags].sort((a, b) => a - b);
  const filingLagBaseline: FilingLagBaseline = {
    sampleSize: sortedLags.length,
    medianDaysAfterFyEnd: computeMedian(sortedLags),
    minDaysAfterFyEnd: sortedLags[0] ?? null,
    maxDaysAfterFyEnd: sortedLags[sortedLags.length - 1] ?? null,
  };

  // Compute suspected unit mismatch hypotheses (needs prior & next reported FYs)
  const reportedIndices = financialYears
    .map((fy, idx) => (fy.status === 'reported' && fy.accounts ? idx : -1))
    .filter((i) => i >= 0);

  for (let pos = 1; pos < reportedIndices.length - 1; pos++) {
    const prev = financialYears[reportedIndices[pos - 1]!]!;
    const curr = financialYears[reportedIndices[pos]!]!;
    const next = financialYears[reportedIndices[pos + 1]!]!;
    const hypothesis = computeUnitMismatchHypothesis(curr, prev, next);
    if (hypothesis) {
      curr.suspectedUnitHypothesis = hypothesis;
    }
  }

  // Compute YoY vs multi-year gap comparisons strictly
  let lastReported: FinancialYearResult | null = null;
  for (const fyRow of financialYears) {
    if (fyRow.status !== 'reported' || !fyRow.accounts) continue;
    if (lastReported && lastReported.accounts) {
      const prevYear = parseFinancialYearStart(lastReported.fy);
      const currYear = parseFinancialYearStart(fyRow.fy);
      const gapYears = prevYear !== null && currYear !== null ? currYear - prevYear : null;
      const revPrev = lastReported.accounts.revenueInr;
      const revCurr = fyRow.accounts.revenueInr;
      const profPrev = lastReported.accounts.profitInr;
      const profCurr = fyRow.accounts.profitInr;

      if (gapYears === 1) {
        let warning: string | null = null;
        if (lastReported.isPartialOperatingYear) {
          warning = `Compared against partial initial year FY ${lastReported.fy} (${lastReported.operatingDays ?? '?'} days).`;
        } else if (lastReported.suspectedUnitHypothesis) {
          warning = `Base year FY ${lastReported.fy} has a suspected unit mismatch; YoY % may be distorted.`;
        } else if (fyRow.suspectedUnitHypothesis) {
          warning = `FY ${fyRow.fy} has a suspected unit mismatch; YoY % may be distorted.`;
        }

        fyRow.comparisons = {
          priorFyWithData: lastReported.fy,
          gapYears: 1,
          isTrueYoY: true,
          yoyRevenuePct: safePctChange(revPrev, revCurr),
          yoyProfitDiffInr: profCurr - profPrev,
          yoyProfitPct: safePctChange(profPrev, profCurr),
          multiYearRevenuePct: null,
          multiYearRevenueCagrPct: null,
          multiYearProfitDiffInr: null,
          comparisonWarning: warning,
        };
      } else if (gapYears !== null && gapYears > 1) {
        fyRow.comparisons = {
          priorFyWithData: lastReported.fy,
          gapYears,
          isTrueYoY: false,
          yoyRevenuePct: null, // Suppressed to avoid false 1-year YoY across missing FY
          yoyProfitDiffInr: null,
          yoyProfitPct: null,
          multiYearRevenuePct: safePctChange(revPrev, revCurr),
          multiYearRevenueCagrPct: safeCagrPct(revPrev, revCurr, gapYears),
          multiYearProfitDiffInr: profCurr - profPrev,
          comparisonWarning: `1-year YoY suppressed because intermediate FY filing(s) are missing or excluded between FY ${lastReported.fy} and FY ${fyRow.fy}. Showing ${gapYears}-year change instead.`,
        };
      }
    }
    lastReported = fyRow;
  }

  // Long-horizon metrics
  const reportedRows = financialYears.filter((fy) => fy.status === 'reported' && fy.accounts);
  const firstReported = reportedRows[0] ?? null;
  const latestReported = reportedRows[reportedRows.length - 1] ?? null;

  let startToLatest: LongHorizonMetrics['startToLatest'] = null;
  if (firstReported?.accounts && latestReported?.accounts && firstReported !== latestReported) {
    const startY = parseFinancialYearStart(firstReported.fy);
    const endY = parseFinancialYearStart(latestReported.fy);
    const years = startY !== null && endY !== null ? endY - startY : 0;
    if (years > 0) {
      startToLatest = {
        fromFy: firstReported.fy,
        toFy: latestReported.fy,
        years,
        revenueMultiple:
          firstReported.accounts.revenueInr > 0
            ? latestReported.accounts.revenueInr / firstReported.accounts.revenueInr
            : null,
        revenueCagrPct: safeCagrPct(
          firstReported.accounts.revenueInr,
          latestReported.accounts.revenueInr,
          years,
        ),
        isStartPartialYear: firstReported.isPartialOperatingYear,
      };
    }
  }

  const firstFull = reportedRows.find((r) => !r.isPartialOperatingYear) ?? null;
  let firstFullYearToLatest: LongHorizonMetrics['firstFullYearToLatest'] = null;
  if (firstFull?.accounts && latestReported?.accounts && firstFull !== latestReported) {
    const startY = parseFinancialYearStart(firstFull.fy);
    const endY = parseFinancialYearStart(latestReported.fy);
    const years = startY !== null && endY !== null ? endY - startY : 0;
    if (years > 0) {
      firstFullYearToLatest = {
        fromFy: firstFull.fy,
        toFy: latestReported.fy,
        years,
        revenueMultiple:
          firstFull.accounts.revenueInr > 0
            ? latestReported.accounts.revenueInr / firstFull.accounts.revenueInr
            : null,
        revenueCagrPct: safeCagrPct(
          firstFull.accounts.revenueInr,
          latestReported.accounts.revenueInr,
          years,
        ),
      };
    }
  }

  let latestCleanTwoYearBridge: LongHorizonMetrics['latestCleanTwoYearBridge'] = null;
  if (reportedRows.length >= 3 && latestReported?.accounts) {
    const prev = reportedRows[reportedRows.length - 2]!;
    const prevPrev = reportedRows[reportedRows.length - 3]!;
    if (prev.suspectedUnitHypothesis && prevPrev.accounts) {
      const startY = parseFinancialYearStart(prevPrev.fy);
      const endY = parseFinancialYearStart(latestReported.fy);
      const years = startY !== null && endY !== null ? endY - startY : 0;
      if (years > 0) {
        const revDiff = latestReported.accounts.revenueInr - prevPrev.accounts.revenueInr;
        const profDiff = latestReported.accounts.profitInr - prevPrev.accounts.profitInr;
        latestCleanTwoYearBridge = {
          fromFy: prevPrev.fy,
          toFy: latestReported.fy,
          years,
          revenueDiffInr: revDiff,
          revenuePct: safePctChange(prevPrev.accounts.revenueInr, latestReported.accounts.revenueInr),
          revenueCagrPct: safeCagrPct(
            prevPrev.accounts.revenueInr,
            latestReported.accounts.revenueInr,
            years,
          ),
          profitDiffInr: profDiff,
          profitPct: safePctChange(prevPrev.accounts.profitInr, latestReported.accounts.profitInr),
        };
      }
    }
  }

  // Governance summary
  const directorEvents: DirectorTenureEvent[] = [];
  const activeDirectors = new Set<string>();

  if (incTyped && incorporationFiling) {
    for (const dir of incTyped.directors) {
      directorEvents.push({
        name: dir,
        action: 'appointed_at_incorporation',
        date: incorporationFiling.normalizedFiledDate,
        rawDate: incorporationFiling.rawFiledDate,
        filingId: incorporationFiling.id,
        rawIndex: incorporationFiling.rawIndex,
      });
    }
  }

  for (const f of filings) {
    if (f.resolutionStatus !== 'canonical' || !f.typed) continue;
    if (f.typed.form === 'Director joined') {
      directorEvents.push({
        name: (f.typed as { name: string }).name,
        action: 'joined',
        date: f.normalizedFiledDate,
        rawDate: f.rawFiledDate,
        filingId: f.id,
        rawIndex: f.rawIndex,
      });
    } else if (f.typed.form === 'Director left') {
      directorEvents.push({
        name: (f.typed as { name: string }).name,
        action: 'left',
        date: f.normalizedFiledDate,
        rawDate: f.rawFiledDate,
        filingId: f.id,
        rawIndex: f.rawIndex,
      });
    }
  }

  directorEvents.sort((a, b) => {
    const da = a.date ?? '9999-99-99';
    const db = b.date ?? '9999-99-99';
    if (da !== db) return da.localeCompare(db);
    return a.rawIndex - b.rawIndex;
  });

  for (const evt of directorEvents) {
    if (evt.action === 'appointed_at_incorporation' || evt.action === 'joined') {
      activeDirectors.add(evt.name);
    } else {
      activeDirectors.delete(evt.name);
    }
  }

  const shareAllotments: ShareAllotmentSummary[] = filings
    .filter(
      (f) => f.form === 'Share allotment' && f.resolutionStatus === 'canonical' && f.typed !== null,
    )
    .map((f) => {
      const sa = f.typed as ShareAllotmentFiling;
      const implied = sa.shares > 0 ? sa.raised_inr / sa.shares : null;
      return {
        filingId: f.id,
        rawIndex: f.rawIndex,
        date: f.normalizedFiledDate,
        shares: sa.shares,
        raisedInr: sa.raised_inr,
        impliedPricePerShareInr: implied,
        note:
          implied !== null
            ? `Implied average issue price: ${formatInr(implied, 'rupees')}/share. Nominal face value vs share premium is not disclosed in the filing.`
            : 'Share count is zero; implied issue price unavailable.',
      };
    });

  // Loan lifecycle matching by normalized (lender, amount_inr)
  const loanRegs = filings.filter(
    (f) => f.form === 'Loan registered' && f.resolutionStatus === 'canonical' && f.typed !== null,
  );
  const loanReps = filings.filter(
    (f) => f.form === 'Loan repaid' && f.resolutionStatus === 'canonical' && f.typed !== null,
  );
  const matchedRepIndices = new Set<number>();
  const loans: LoanLifecycle[] = [];

  for (const reg of loanRegs) {
    const regTyped = reg.typed as LoanRegisteredFiling;
    const keyLender = regTyped.lender.trim().toLowerCase();
    const rep = loanReps.find((r) => {
      if (matchedRepIndices.has(r.rawIndex)) return false;
      const rt = r.typed as LoanRepaidFiling;
      return rt.lender.trim().toLowerCase() === keyLender && rt.amount_inr === regTyped.amount_inr;
    });

    if (rep) {
      matchedRepIndices.add(rep.rawIndex);
      const dayDelta = diffDaysIso(reg.normalizedFiledDate, rep.normalizedFiledDate);
      const isConflict = dayDelta !== null && dayDelta < 0;
      loans.push({
        id: `loan-${reg.id ?? reg.rawIndex}-${rep.id ?? rep.rawIndex}`,
        lender: regTyped.lender,
        amountInr: regTyped.amount_inr,
        status: isConflict ? 'conflicting_dates' : 'repaid',
        registered: {
          filingId: reg.id ?? `idx-${reg.rawIndex}`,
          rawIndex: reg.rawIndex,
          filedDate: reg.normalizedFiledDate,
          rawFiledDate: reg.rawFiledDate,
          numericId: reg.numericId,
        },
        repaid: {
          filingId: rep.id ?? `idx-${rep.rawIndex}`,
          rawIndex: rep.rawIndex,
          filedDate: rep.normalizedFiledDate,
          rawFiledDate: rep.rawFiledDate,
          numericId: rep.numericId,
        },
        daysBetweenRegistrationAndRepayment: dayDelta,
        note: isConflict
          ? `Repayment filing date (${rep.normalizedFiledDate}) is ${Math.abs(dayDelta)} days BEFORE registration date (${reg.normalizedFiledDate}). Loan status cannot be confirmed without source verification.`
          : 'Repayment follows registration chronologically.',
      });
    } else {
      loans.push({
        id: `loan-${reg.id ?? reg.rawIndex}`,
        lender: regTyped.lender,
        amountInr: regTyped.amount_inr,
        status: 'active_or_unrepaid',
        registered: {
          filingId: reg.id ?? `idx-${reg.rawIndex}`,
          rawIndex: reg.rawIndex,
          filedDate: reg.normalizedFiledDate,
          rawFiledDate: reg.rawFiledDate,
          numericId: reg.numericId,
        },
        repaid: null,
        daysBetweenRegistrationAndRepayment: null,
        note: 'No matching repayment filing appears in the supplied dataset.',
      });
    }
  }

  for (const rep of loanReps) {
    if (matchedRepIndices.has(rep.rawIndex)) continue;
    const repTyped = rep.typed as LoanRepaidFiling;
    loans.push({
      id: `loan-unpaired-${rep.id ?? rep.rawIndex}`,
      lender: repTyped.lender,
      amountInr: repTyped.amount_inr,
      status: 'unpaired_repayment',
      registered: null,
      repaid: {
        filingId: rep.id ?? `idx-${rep.rawIndex}`,
        rawIndex: rep.rawIndex,
        filedDate: rep.normalizedFiledDate,
        rawFiledDate: rep.rawFiledDate,
        numericId: rep.numericId,
      },
      daysBetweenRegistrationAndRepayment: null,
      note: 'No matching loan registration record exists in the supplied filings.',
    });
  }

  const governance: GovernanceSummary = {
    incorporation:
      incTyped && incorporationFiling
        ? {
            filingId: incorporationFiling.id,
            rawIndex: incorporationFiling.rawIndex,
            date: incorporationFiling.normalizedFiledDate,
            capitalInr: incTyped.capital_inr,
            capitalTypeNote:
              'Filing does not specify whether this figure is authorized or paid-up capital.',
            initialDirectors: [...incTyped.directors],
          }
        : null,
    currentKnownDirectors: [...activeDirectors],
    directorEvents,
    shareholderHistory: financialYears.map((fy) => ({
      fy: fy.fy,
      shareholders: fy.annualReturn?.shareholders ?? null,
      filingId: fy.annualReturn?.filingId ?? null,
      rawIndex: fy.annualReturn?.rawIndex ?? null,
    })),
    shareAllotments,
    loans,
  };

  return {
    financialYears,
    filingLagBaseline,
    longHorizonMetrics: {
      startToLatest,
      firstFullYearToLatest,
      latestCleanTwoYearBridge,
    },
    governance,
  };
}
