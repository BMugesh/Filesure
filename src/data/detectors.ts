import { diffDaysIso, fyEndDateIso } from './dates';
import type { MetricsOutput } from './metrics';
import type { AnomalyRecord, NormalizedFiling } from './types';
import { formatInr, formatPct } from './units';

export function detectAnomalies(
  filings: NormalizedFiling[],
  dedupeAnomalies: AnomalyRecord[],
  metrics: MetricsOutput,
): AnomalyRecord[] {
  const anomalies: AnomalyRecord[] = [...dedupeAnomalies];

  // 1. Unknown filing types
  for (const f of filings) {
    if (!f.isKnownForm && f.resolutionStatus !== 'invalid_schema') {
      anomalies.push({
        id: `anom-unknown_filing_type-${f.id ?? f.rawIndex}`,
        ruleCode: 'unknown_filing_type',
        category: 'warning',
        severity: 'low',
        title: `Unrecognized filing form: "${f.form}"`,
        explanation: `Filing ${f.id ?? `at index ${f.rawIndex}`} uses form type "${f.form}", which is not one of the 8 modeled forms. It is preserved verbatim without specialized financial parsing.`,
        detectionReason: `form="${f.form}" is outside KNOWN_FORM_TYPES.`,
        handlingDecision: 'Preserved under UnknownFiling fallback schema; visible in raw explorer and timeline.',
        affectsCalculations: false,
        calculationImpact: 'None; excluded from specialized financial/governance calculations.',
        verificationStatus: 'observation',
        affectedFilingIds: f.id ? [f.id] : [],
        rawIndices: [f.rawIndex],
        financialYears: f.effectiveFy ? [f.effectiveFy] : [],
        evidence: { form: f.form, extraFieldCount: f.extraFields.length },
      });
    }
  }

  // 2. Date format inconsistencies & invalid dates & invalid FYs
  for (const f of filings) {
    if (f.dateFormat === 'dmy_slash') {
      anomalies.push({
        id: `anom-mixed_date_format-${f.id ?? f.rawIndex}-idx${f.rawIndex}`,
        ruleCode: 'mixed_date_format',
        category: 'warning',
        severity: 'low',
        title: `Non-ISO date format in ${f.id ?? `record #${f.rawIndex}`}`,
        explanation: `Raw filed date "${f.rawFiledDate}" uses DD/MM/YYYY instead of ISO YYYY-MM-DD. Parsed unambiguously as ${f.normalizedFiledDate}.`,
        detectionReason: `filed="${f.rawFiledDate}" matched DD/MM/YYYY rather than YYYY-MM-DD.`,
        handlingDecision: 'Normalized internally to ISO YYYY-MM-DD while preserving the raw date string.',
        affectsCalculations: false,
        calculationImpact: 'None; normalized cleanly before chronology and lag calculations.',
        verificationStatus: 'normalized_deterministically',
        affectedFilingIds: f.id ? [f.id] : [],
        rawIndices: [f.rawIndex],
        financialYears: f.effectiveFy ? [f.effectiveFy] : [],
        evidence: {
          rawDate: f.rawFiledDate,
          normalizedDate: f.normalizedFiledDate,
          format: f.dateFormat,
        },
      });
    } else if (f.dateFormat === 'invalid' && f.resolutionStatus !== 'invalid_schema') {
      anomalies.push({
        id: `anom-invalid_date-${f.id ?? f.rawIndex}-idx${f.rawIndex}`,
        ruleCode: 'invalid_date',
        category: 'data_error',
        severity: 'high',
        title: `Invalid filing date in ${f.id ?? `record #${f.rawIndex}`}`,
        explanation: `Filed date "${f.rawFiledDate ?? 'missing'}" cannot be parsed as a valid calendar date.`,
        detectionReason: 'Failed both ISO YYYY-MM-DD and DD/MM/YYYY calendar validation.',
        handlingDecision: 'Kept normalizedFiledDate as null; record excluded from chronology and lag math.',
        affectsCalculations: true,
        calculationImpact: 'Excluded from filing-lag baseline and date-based sorting.',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: f.id ? [f.id] : [],
        rawIndices: [f.rawIndex],
        financialYears: f.reportedFy ? [f.reportedFy] : [],
        evidence: { rawDate: f.rawFiledDate },
      });
    }

    if (f.reportedFy !== null && !f.isReportedFyValid && f.resolutionStatus !== 'invalid_schema') {
      anomalies.push({
        id: `anom-invalid_financial_year-${f.id ?? f.rawIndex}-idx${f.rawIndex}`,
        ruleCode: 'invalid_financial_year',
        category: 'data_error',
        severity: 'medium',
        title: `Invalid financial year format in ${f.id ?? `record #${f.rawIndex}`}`,
        explanation: `financial_year "${f.reportedFy}" does not match consecutive Indian FY format YYYY-YY (e.g., "2023-24").`,
        detectionReason: 'Failed FY regex or consecutive-year check ((startYear + 1) % 100 === endYear).',
        handlingDecision: 'Preserved verbatim; excluded from continuous FY table unless valid.',
        affectsCalculations: true,
        calculationImpact: 'Prevents record from indexing into a financial-year slot.',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: f.id ? [f.id] : [],
        rawIndices: [f.rawIndex],
        financialYears: [],
        evidence: { reportedFy: f.reportedFy },
      });
    }
  }

  // 3. Mixed financial units across Accounts filings
  const accountUnits = new Set<string>();
  const unitFilingIds: string[] = [];
  const unitRawIndices: number[] = [];
  for (const f of filings) {
    if (f.form === 'Accounts' && f.normalizedFinancials) {
      accountUnits.add(f.normalizedFinancials.reportedUnit);
      if (f.id) unitFilingIds.push(f.id);
      unitRawIndices.push(f.rawIndex);
    }
  }
  if (accountUnits.size > 1) {
    const countsByUnit: Record<string, number> = {};
    for (const f of filings) {
      if (f.form === 'Accounts' && f.normalizedFinancials) {
        const u = f.normalizedFinancials.reportedUnit;
        countsByUnit[u] = (countsByUnit[u] ?? 0) + 1;
      }
    }
    anomalies.push({
      id: 'anom-mixed_financial_units-accounts',
      ruleCode: 'mixed_financial_units',
      category: 'warning',
      severity: 'medium',
      title: `Mixed monetary units across Accounts (${[...accountUnits].sort().join(', ')})`,
      explanation: `Accounts filings report amounts in ${[...accountUnits].sort().join(', ')}. Raw values cannot be compared directly without normalization (for example, 1 crore equals 100 lakhs and 1,00,00,000 rupees).`,
      detectionReason: `${accountUnits.size} distinct unit values detected across Accounts filings.`,
      handlingDecision: 'Normalized all amounts into exact integer INR internally while preserving original units and values.',
      affectsCalculations: true,
      calculationImpact: 'Required for apples-to-apples charting, margin, and growth calculations.',
      verificationStatus: 'normalized_deterministically',
      affectedFilingIds: [...new Set(unitFilingIds)],
      rawIndices: unitRawIndices,
      financialYears: metrics.financialYears
        .filter((fy) => fy.status === 'reported')
        .map((fy) => fy.fy),
      evidence: {
        unitsFound: [...accountUnits].sort().join(', '),
        rupeesRecords: countsByUnit.rupees ?? 0,
        lakhsRecords: countsByUnit.lakhs ?? 0,
        croresRecords: countsByUnit.crores ?? 0,
      },
    });
  }

  // 4. Financial-year level anomalies
  const missingAnnualReturnFys: string[] = [];
  const medianLag = metrics.filingLagBaseline.medianDaysAfterFyEnd;

  for (const fyRow of metrics.financialYears) {
    // Missing Accounts FY
    if (fyRow.status === 'missing_accounts') {
      const eventsInFy = filings.filter(
        (f) => f.resolutionStatus === 'canonical' && f.effectiveFy === fyRow.fy,
      );
      const eventIds = eventsInFy.map((e) => e.id).filter((x): x is string => x !== null);
      const eventNote =
        eventIds.length > 0
          ? ` Non-financial filing(s) (${eventIds.join(', ')}) did occur during FY ${fyRow.fy}, so this gap does NOT imply the company stopped operating.`
          : ' A missing filing does NOT prove the company ceased operations during this period.';

      anomalies.push({
        id: `anom-missing_accounts_fy-${fyRow.fy}`,
        ruleCode: 'missing_accounts_fy',
        category: 'warning',
        severity: 'high',
        title: `Missing Accounts filing for FY ${fyRow.fy}`,
        explanation: `No Accounts filing is present for FY ${fyRow.fy}.${eventNote}`,
        detectionReason: `Continuous FY span includes FY ${fyRow.fy}, but zero canonical or conflicting Accounts records exist for it.`,
        handlingDecision: 'Rendered as an explicit missing-data gap (no interpolation). 1-year YoY growth on the following FY is suppressed in favor of a multi-year bridge.',
        affectsCalculations: true,
        calculationImpact: 'Suppresses misleading 1-year YoY comparison across the missing period.',
        verificationStatus: 'verified_from_source',
        affectedFilingIds: eventIds,
        rawIndices: eventsInFy.map((e) => e.rawIndex),
        financialYears: [fyRow.fy],
        evidence: {
          nonFinancialEventsInFy: eventIds.length,
          nonFinancialEventIds: eventIds.join(', ') || null,
        },
      });
    }

    // Missing Annual Return
    if (!fyRow.annualReturn) {
      missingAnnualReturnFys.push(fyRow.fy);
    }

    if (!fyRow.accounts) continue;

    // Suspected unit mismatch
    if (fyRow.suspectedUnitHypothesis) {
      const hyp = fyRow.suspectedUnitHypothesis;
      anomalies.push({
        id: `anom-suspected_unit_mismatch-${fyRow.accounts.canonicalFilingId}`,
        ruleCode: 'suspected_unit_mismatch',
        category: 'warning',
        severity: 'critical',
        title: `Suspected unit mismatch in FY ${fyRow.fy} (${fyRow.accounts.canonicalFilingId})`,
        explanation: `FY ${fyRow.fy} reports ${formatInr(fyRow.accounts.revenueInr, 'lakhs')} revenue (${fyRow.accounts.reportedRevenue} ${fyRow.accounts.reportedUnit}) — roughly ${hyp.ratioVsAsFiled.toFixed(1)}× below the geometric mean of neighboring years (${formatInr(hyp.neighborGeometricMeanInr, 'lakhs')}). Yet its net margin (${formatPct(fyRow.accounts.netMarginPct)}) aligns closely with adjacent years. A hypothetical "${hyp.assumedUnit}" reading (${formatInr(hyp.revenueInr, 'lakhs')}) sits only ${formatPct(hyp.pctDiffFromGeomMean, { signed: true })} from neighbors' midpoint. This figure is NOT assumed wrong and has NOT been modified.`,
        detectionReason: `As-filed revenue diverges >= 25× from adjacent-year geometric mean while "${hyp.assumedUnit}" scaling fits within 0.5×–2.0× with consistent net margin.`,
        handlingDecision: 'Kept as-filed values as default canonical truth; attached an optional unverified hypothesis preview for user comparison.',
        affectsCalculations: false,
        calculationImpact: 'Default metrics use as-filed values unchanged; caution badges appear on FY 2023-24 and adjacent YoY percentages.',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: [fyRow.accounts.canonicalFilingId],
        rawIndices: [fyRow.accounts.canonicalRawIndex],
        financialYears: [fyRow.fy],
        evidence: {
          reportedUnit: fyRow.accounts.reportedUnit,
          asFiledRevenueInr: fyRow.accounts.revenueInr,
          asFiledProfitInr: fyRow.accounts.profitInr,
          asFiledMarginPct:
            fyRow.accounts.netMarginPct !== null
              ? Number(fyRow.accounts.netMarginPct.toFixed(2))
              : null,
          neighborGeometricMeanInr: Math.round(hyp.neighborGeometricMeanInr),
          ratioVsAsFiled: Number(hyp.ratioVsAsFiled.toFixed(2)),
          assumedUnit: hyp.assumedUnit,
          hypothesisRevenueInr: hyp.revenueInr,
          pctDiffFromGeomMean: Number(hyp.pctDiffFromGeomMean.toFixed(2)),
        },
        hypothesis: hyp,
      });
    }

    // Partial initial operating year
    if (fyRow.isPartialOperatingYear) {
      anomalies.push({
        id: `anom-partial_initial_year-${fyRow.fy}`,
        ruleCode: 'partial_initial_year',
        category: 'business_observation',
        severity: 'info',
        title: `Partial initial operating year (FY ${fyRow.fy})`,
        explanation: `Incorporation occurred after April 1, so FY ${fyRow.fy} covers ${fyRow.operatingDays ?? '?'} inclusive calendar days (~${((fyRow.operatingDays ?? 0) / 30.44).toFixed(1)} months), which naturally inflates the following year's YoY growth percentage.`,
        detectionReason: 'Incorporation filing date falls strictly after FY start date (April 1).',
        handlingDecision: 'Annotated FY as partial year and provided a separate full-year-start CAGR.',
        affectsCalculations: false,
        calculationImpact: 'None on raw FY values; adds context to FY 2017-18 YoY %.',
        verificationStatus: 'observation',
        affectedFilingIds: [fyRow.accounts.canonicalFilingId],
        rawIndices: [fyRow.accounts.canonicalRawIndex],
        financialYears: [fyRow.fy],
        evidence: { operatingDays: fyRow.operatingDays },
      });
    }

    // Negative profit
    if (fyRow.accounts.profitInr < 0) {
      anomalies.push({
        id: `anom-negative_profit-${fyRow.fy}-${fyRow.accounts.canonicalFilingId}`,
        ruleCode: 'negative_profit',
        category: 'business_observation',
        severity: fyRow.isPartialOperatingYear ? 'info' : 'medium',
        title: `Net loss reported in FY ${fyRow.fy}`,
        explanation: `Company reported a net loss of ${formatInr(fyRow.accounts.profitInr, 'lakhs')} (${formatPct(fyRow.accounts.netMarginPct)} margin) on revenue of ${formatInr(fyRow.accounts.revenueInr, 'lakhs')}.`,
        detectionReason: 'Canonical profitInr < 0.',
        handlingDecision: 'Preserved negative profit faithfully in charts, margins, and comparisons.',
        affectsCalculations: false,
        calculationImpact: 'Valid business outcome; reflected directly in all metrics.',
        verificationStatus: 'verified_from_source',
        affectedFilingIds: [fyRow.accounts.canonicalFilingId],
        rawIndices: [fyRow.accounts.canonicalRawIndex],
        financialYears: [fyRow.fy],
        evidence: {
          profitInr: fyRow.accounts.profitInr,
          revenueInr: fyRow.accounts.revenueInr,
          netMarginPct:
            fyRow.accounts.netMarginPct !== null
              ? Number(fyRow.accounts.netMarginPct.toFixed(2))
              : null,
        },
      });
    }

    // Profit-to-loss swing
    if (fyRow.comparisons.isTrueYoY && fyRow.comparisons.priorFyWithData) {
      const prevRow = metrics.financialYears.find((r) => r.fy === fyRow.comparisons.priorFyWithData);
      if (
        prevRow?.accounts &&
        prevRow.accounts.profitInr > 0 &&
        fyRow.accounts.profitInr < 0
      ) {
        anomalies.push({
          id: `anom-profit_to_loss_swing-${fyRow.fy}`,
          ruleCode: 'profit_to_loss_swing',
          category: 'business_observation',
          severity: 'medium',
          title: `Profit-to-loss swing in FY ${fyRow.fy}`,
          explanation: `Net profit shifted from ${formatInr(prevRow.accounts.profitInr, 'lakhs')} in FY ${prevRow.fy} to ${formatInr(fyRow.accounts.profitInr, 'lakhs')} in FY ${fyRow.fy} (${formatInr(fyRow.accounts.profitInr - prevRow.accounts.profitInr, 'lakhs')} / ${formatPct(fyRow.comparisons.yoyProfitPct, { signed: true })}), while revenue changed ${formatPct(fyRow.comparisons.yoyRevenuePct, { signed: true })}.`,
          detectionReason: 'Consecutive reported FYs transitioned from profitInr > 0 to profitInr < 0.',
          handlingDecision: 'Surfaced as a key business inflection point in the timeline and chart narrative.',
          affectsCalculations: false,
          calculationImpact: 'None; informational business observation.',
          verificationStatus: 'observation',
          affectedFilingIds: [prevRow.accounts.canonicalFilingId, fyRow.accounts.canonicalFilingId],
          rawIndices: [prevRow.accounts.canonicalRawIndex, fyRow.accounts.canonicalRawIndex],
          financialYears: [prevRow.fy, fyRow.fy],
          evidence: {
            prevProfitInr: prevRow.accounts.profitInr,
            currProfitInr: fyRow.accounts.profitInr,
            profitDiffInr: fyRow.accounts.profitInr - prevRow.accounts.profitInr,
            yoyRevenuePct:
              fyRow.comparisons.yoyRevenuePct !== null
                ? Number(fyRow.comparisons.yoyRevenuePct.toFixed(2))
                : null,
          },
        });
      }

      // Unusual revenue change (|YoY| > 100% or < -50%)
      const yoyRev = fyRow.comparisons.yoyRevenuePct;
      if (yoyRev !== null && (yoyRev > 100 || yoyRev < -50)) {
        const involvesUnitSuspect = Boolean(
          fyRow.suspectedUnitHypothesis || prevRow?.suspectedUnitHypothesis,
        );
        const involvesPartialStart = Boolean(prevRow?.isPartialOperatingYear);
        const qualifier = involvesUnitSuspect
          ? ' Likely distorted by suspected unit mismatch in FY 2023-24.'
          : involvesPartialStart
            ? ` Inflated by partial prior year FY ${prevRow!.fy} (${prevRow!.operatingDays ?? '?'} days).`
            : '';

        anomalies.push({
          id: `anom-unusual_revenue_change-${fyRow.fy}`,
          ruleCode: 'unusual_revenue_change',
          category: 'business_observation',
          severity: involvesUnitSuspect ? 'high' : 'low',
          title: `Unusual YoY revenue swing in FY ${fyRow.fy} (${formatPct(yoyRev, { signed: true })})`,
          explanation: `As-filed revenue moved from ${formatInr(prevRow!.accounts!.revenueInr, 'lakhs')} (FY ${prevRow!.fy}) to ${formatInr(fyRow.accounts.revenueInr, 'lakhs')} (FY ${fyRow.fy}), a ${formatPct(yoyRev, { signed: true })} change.${qualifier}`,
          detectionReason: 'True 1-year YoY revenue change exceeded +100% or dropped below -50%.',
          handlingDecision: 'Retained exact as-filed YoY % with contextual caveat rather than masking or capping the figure.',
          affectsCalculations: false,
          calculationImpact: 'None; flags interpretation risk on headline growth percentage.',
          verificationStatus: involvesUnitSuspect ? 'unverified_requires_review' : 'observation',
          affectedFilingIds: [prevRow!.accounts!.canonicalFilingId, fyRow.accounts.canonicalFilingId],
          rawIndices: [prevRow!.accounts!.canonicalRawIndex, fyRow.accounts.canonicalRawIndex],
          financialYears: [prevRow!.fy, fyRow.fy],
          evidence: {
            yoyRevenuePct: Number(yoyRev.toFixed(2)),
            involvesUnitSuspect,
            involvesPartialStart,
          },
        });
      }
    }
  }

  // Grouped Missing Annual Return warning
  if (missingAnnualReturnFys.length > 0) {
    anomalies.push({
      id: 'anom-missing_annual_return-grouped',
      ruleCode: 'missing_annual_return',
      category: 'warning',
      severity: 'low',
      title: `Missing Annual Returns for ${missingAnnualReturnFys.length} of ${metrics.financialYears.length} FYs`,
      explanation: `No Annual Return filing is present for: ${missingAnnualReturnFys.join(', ')}. Shareholder count continuity cannot be tracked during these gap years (absent filings do not imply non-operation).`,
      detectionReason: 'Continuous FY span contains years with no canonical Annual return record.',
      handlingDecision: 'Grouped into a single warning to prevent clutter; shareholder counts shown as unknown in gap years.',
      affectsCalculations: false,
      calculationImpact: 'Affects shareholder timeline continuity only; no revenue/profit impact.',
      verificationStatus: 'verified_from_source',
      affectedFilingIds: [],
      rawIndices: [],
      financialYears: missingAnnualReturnFys,
      evidence: {
        missingCount: missingAnnualReturnFys.length,
        totalFysInSpan: metrics.financialYears.length,
        missingFys: missingAnnualReturnFys.join(', '),
      },
    });
  }

  // 5. Late Accounts filing relative to company's own median cadence (initial filings only)
  if (medianLag !== null && metrics.filingLagBaseline.sampleSize >= 3) {
    const initialByFy = new Map<string, NormalizedFiling>();
    for (const f of filings) {
      if (
        f.form === 'Accounts' &&
        f.resolutionStatus !== 'duplicate_dropped' &&
        f.resolutionStatus !== 'invalid_schema' &&
        f.isReportedFyValid &&
        f.reportedFy &&
        f.normalizedFiledDate
      ) {
        const existing = initialByFy.get(f.reportedFy);
        if (
          !existing ||
          (existing.normalizedFiledDate && f.normalizedFiledDate < existing.normalizedFiledDate)
        ) {
          initialByFy.set(f.reportedFy, f);
        }
      }
    }

    for (const [fy, filing] of initialByFy.entries()) {
      const lag = diffDaysIso(fyEndDateIso(fy), filing.normalizedFiledDate);
      if (lag !== null && lag > medianLag + 30) {
        const excess = lag - medianLag;
        anomalies.push({
          id: `anom-late_filing_pattern-${filing.id ?? filing.rawIndex}`,
          ruleCode: 'late_filing_pattern',
          category: 'warning',
          severity: 'medium',
          title: `Delayed Accounts filing for FY ${fy} (${filing.id})`,
          explanation: `${filing.id} was filed on ${filing.normalizedFiledDate} — ${lag} days after FY end (${excess} days later than this company's median cadence of ${medianLag} days across ${metrics.filingLagBaseline.sampleSize} initial Accounts filings). The dataset does not indicate whether a statutory extension applied.`,
          detectionReason: `Initial filing lag (${lag} days) exceeds company median (${medianLag} days) by > 30 days.`,
          handlingDecision: 'Measured dynamically against company cadence without assuming statutory delinquency.',
          affectsCalculations: false,
          calculationImpact: 'None on financial figures; filing-timing observation.',
          verificationStatus: 'observation',
          affectedFilingIds: filing.id ? [filing.id] : [],
          rawIndices: [filing.rawIndex],
          financialYears: [fy],
          evidence: {
            filingLagDays: lag,
            companyMedianLagDays: medianLag,
            daysBeyondMedian: excess,
            sampleSize: metrics.filingLagBaseline.sampleSize,
          },
        });
      }
    }
  }

  // 6. Loan chronological contradictions & unpaired loan events
  for (const loan of metrics.governance.loans) {
    if (loan.status === 'conflicting_dates' && loan.registered && loan.repaid) {
      const daysEarlier = Math.abs(loan.daysBetweenRegistrationAndRepayment ?? 0);
      const regNum = loan.registered.numericId;
      const repNum = loan.repaid.numericId;
      const idClue =
        regNum !== null && repNum !== null && repNum > regNum
          ? ` Notably, repayment filing ID ${loan.repaid.filingId} is numerically much higher than registration ${loan.registered.filingId}, which is consistent with a possible transcription year typo — unverified without original MCA documents.`
          : '';

      anomalies.push({
        id: `anom-loan_chronological_conflict-${loan.registered.filingId}-${loan.repaid.filingId}`,
        ruleCode: 'loan_chronological_conflict',
        category: 'data_error',
        severity: 'critical',
        title: `Loan repaid before registration (${loan.lender})`,
        explanation: `${loan.lender} loan of ${formatInr(loan.amountInr, 'crores')} is marked repaid on ${loan.repaid.filedDate} (${loan.repaid.filingId}) — ${daysEarlier} days BEFORE it was registered on ${loan.registered.filedDate} (${loan.registered.filingId}).${idClue}`,
        detectionReason: `Matched Loan repaid (${loan.repaid.filedDate}) precedes Loan registered (${loan.registered.filedDate}) for identical lender and amount.`,
        handlingDecision: 'Marked loan status as conflicting_dates (unverified). Original dates preserved untouched; no corrected year invented.',
        affectsCalculations: true,
        calculationImpact: 'Prevents falsely reporting the loan as cleanly "Closed/Repaid" or "Outstanding".',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: [loan.registered.filingId, loan.repaid.filingId],
        rawIndices: [loan.registered.rawIndex, loan.repaid.rawIndex],
        financialYears: [],
        evidence: {
          lender: loan.lender,
          amountInr: loan.amountInr,
          registeredDate: loan.registered.filedDate,
          repaidDate: loan.repaid.filedDate,
          dayDelta: loan.daysBetweenRegistrationAndRepayment,
        },
      });
    } else if (loan.status === 'unpaired_repayment' && loan.repaid) {
      anomalies.push({
        id: `anom-loan_unpaired_event-${loan.repaid.filingId}`,
        ruleCode: 'loan_unpaired_event',
        category: 'warning',
        severity: 'medium',
        title: `Unpaired loan repayment (${loan.lender})`,
        explanation: `Loan repayment ${loan.repaid.filingId} (${formatInr(loan.amountInr, 'crores')} to ${loan.lender}) has no matching registration record in the dataset.`,
        detectionReason: 'No canonical Loan registered matched (lender, amount_inr).',
        handlingDecision: 'Displayed with status unpaired_repayment for manual review.',
        affectsCalculations: false,
        calculationImpact: 'Loan lifecycle status cannot be reconciled.',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: [loan.repaid.filingId],
        rawIndices: [loan.repaid.rawIndex],
        financialYears: [],
        evidence: { lender: loan.lender, amountInr: loan.amountInr },
      });
    }
  }

  // 7. Filing-ID sequence inversion check (unique canonical/superseded records sorted by numericId)
  const seqCandidates = filings
    .filter(
      (f) =>
        f.resolutionStatus !== 'duplicate_dropped' &&
        f.resolutionStatus !== 'invalid_schema' &&
        f.numericId !== null &&
        f.normalizedFiledDate !== null,
    )
    .sort((a, b) => a.numericId! - b.numericId!);

  for (let i = 1; i < seqCandidates.length; i++) {
    const prev = seqCandidates[i - 1]!;
    const curr = seqCandidates[i]!;
    if (curr.normalizedFiledDate! < prev.normalizedFiledDate!) {
      const gapDays = diffDaysIso(curr.normalizedFiledDate, prev.normalizedFiledDate) ?? 0;
      const isMajor = gapDays > 180;
      anomalies.push({
        id: `anom-filing_id_sequence_inversion-${prev.id ?? prev.rawIndex}-${curr.id ?? curr.rawIndex}`,
        ruleCode: 'filing_id_sequence_inversion',
        category: 'warning',
        severity: isMajor ? 'high' : 'info',
        title: `Filing ID date inversion: ${curr.id} before ${prev.id}`,
        explanation: isMajor
          ? `${curr.id} (${curr.normalizedFiledDate}) carries a higher filing ID than ${prev.id} (${prev.normalizedFiledDate}) yet is dated ${gapDays} days earlier — strong supporting evidence of a date anomaly.`
          : `${curr.id} (${curr.normalizedFiledDate}) carries a higher filing ID than ${prev.id} (${prev.normalizedFiledDate}) yet is dated ${gapDays} days earlier. Small inversions can happen naturally when event filings overtake drafted financial statements.`,
        detectionReason: `numericId(${curr.id}) > numericId(${prev.id}) while filedDate(${curr.id}) < filedDate(${prev.id}) by ${gapDays} days.`,
        handlingDecision: 'Logged as diagnostic evidence only; filing dates remain unmodified.',
        affectsCalculations: false,
        calculationImpact: 'None; contextual chronology clue.',
        verificationStatus: isMajor ? 'unverified_requires_review' : 'observation',
        affectedFilingIds: [prev.id, curr.id].filter((x): x is string => x !== null),
        rawIndices: [prev.rawIndex, curr.rawIndex],
        financialYears: [...new Set([prev.effectiveFy, curr.effectiveFy].filter((x): x is string => x !== null))],
        evidence: {
          previousId: prev.id,
          previousDate: prev.normalizedFiledDate,
          currentId: curr.id,
          currentDate: curr.normalizedFiledDate,
          daysEarlierThanPriorId: gapDays,
        },
      });
    }
  }

  // Sort anomalies cleanly by severity priority then deterministic id
  const severityOrder: Record<AnomalyRecord['severity'], number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
    info: 4,
  };
  anomalies.sort((a, b) => {
    const sa = severityOrder[a.severity];
    const sb = severityOrder[b.severity];
    if (sa !== sb) return sa - sb;
    return a.id.localeCompare(b.id);
  });

  // Attach anomaly IDs onto corresponding FinancialYearResult rows
  for (const fyRow of metrics.financialYears) {
    fyRow.anomalyIds = anomalies
      .filter((a) => a.financialYears.includes(fyRow.fy))
      .map((a) => a.id);
  }

  return anomalies;
}
