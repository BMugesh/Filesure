import {
  deriveIndianFyFromIsoDate,
  isValidFinancialYear,
  parseFilingDate,
  parseNumericFilingId,
} from './dates';
import { resolveDuplicatesAndRevisions } from './dedupe';
import { detectAnomalies } from './detectors';
import { computeMetrics } from './metrics';
import { buildNarratives } from './narratives';
import {
  DatasetEnvelopeSchema,
  deepFreeze,
  TOP_LEVEL_KNOWN_KEYS,
  validateFilingRecord,
} from './schemas';
import type {
  AccountsFiling,
  AnomalyRecord,
  CompanyAnalysis,
  DirectorJoinedFiling,
  DirectorLeftFiling,
  IncorporationFiling,
  LoanRegisteredFiling,
  LoanRepaidFiling,
  NormalizedFiling,
  ShareAllotmentFiling,
  TimelineEvent,
} from './types';
import { convertToInr, formatInr } from './units';

function createEmptyAnalysis(
  ingestionStatus: CompanyAnalysis['ingestionStatus'],
  rawText: string,
  anomalies: AnomalyRecord[],
  metadata?: Partial<CompanyAnalysis['metadata']>,
): CompanyAnalysis {
  const dataErrors = anomalies.filter((a) => a.category === 'data_error').length;
  const warnings = anomalies.filter((a) => a.category === 'warning').length;
  const businessObservations = anomalies.filter((a) => a.category === 'business_observation').length;
  return {
    ingestionStatus,
    rawText,
    metadata: {
      company: metadata?.company ?? null,
      note: metadata?.note ?? null,
      extraTopLevelKeys: metadata?.extraTopLevelKeys ?? [],
    },
    counts: {
      rawRecords: 0,
      uniqueFilingIds: 0,
      validRecords: 0,
      invalidRecords: 0,
      unknownFormRecords: 0,
      duplicateRecordsDropped: 0,
      supersededRevisions: 0,
      unresolvedConflicts: 0,
      financialYearsInSpan: 0,
      reportedAccountsYears: 0,
      missingAccountsYears: 0,
      presentAnnualReturns: 0,
      missingAnnualReturns: 0,
      dataErrors,
      warnings,
      businessObservations,
    },
    normalizedFilings: [],
    financialYears: [],
    filingLagBaseline: {
      sampleSize: 0,
      medianDaysAfterFyEnd: null,
      minDaysAfterFyEnd: null,
      maxDaysAfterFyEnd: null,
    },
    longHorizonMetrics: {
      startToLatest: null,
      firstFullYearToLatest: null,
      latestCleanTwoYearBridge: null,
    },
    governance: {
      incorporation: null,
      currentKnownDirectors: [],
      directorEvents: [],
      shareholderHistory: [],
      shareAllotments: [],
      loans: [],
    },
    anomalies,
    timeline: [],
    executiveNarrative: {
      headline: 'No filing data available to analyze.',
      bullets: [],
      cautionBanner: anomalies[0]?.explanation ?? null,
    },
    yearNarratives: [],
  };
}

function buildTimeline(
  filings: NormalizedFiling[],
  anomalies: AnomalyRecord[],
): TimelineEvent[] {
  const anomalyIdsByRawIndex = new Map<number, string[]>();
  for (const a of anomalies) {
    for (const idx of a.rawIndices) {
      const list = anomalyIdsByRawIndex.get(idx) ?? [];
      list.push(a.id);
      anomalyIdsByRawIndex.set(idx, list);
    }
  }

  const events: TimelineEvent[] = filings.map((f) => {
    const linkedAnomalyIds = anomalyIdsByRawIndex.get(f.rawIndex) ?? [];
    const hasConflict = f.resolutionStatus === 'conflict_unresolved' || linkedAnomalyIds.some((id) => id.includes('loan_chronological_conflict'));

    let type: TimelineEvent['type'] = 'unknown';
    let title = f.form || 'Unknown filing';
    let description = f.validationErrors.length > 0 ? f.validationErrors.join('; ') : 'Preserved filing record.';

    if (f.typed) {
      switch (f.typed.form) {
        case 'Incorporation': {
          const inc = f.typed as IncorporationFiling;
          type = 'incorporation';
          title = 'Company incorporated';
          description = `Initial directors: ${inc.directors.join(', ')}. Reported capital: ${formatInr(inc.capital_inr, 'lakhs')} (authorized/paid-up unspecified).`;
          break;
        }
        case 'Accounts': {
          const acc = f.typed as AccountsFiling;
          type = 'accounts';
          title = acc.note ? `Accounts (${acc.note}) — FY ${acc.financial_year}` : `Accounts — FY ${acc.financial_year}`;
          const fin = f.normalizedFinancials;
          description = fin
            ? `Revenue ${formatInr(fin.revenueInr, 'lakhs')}, net ${fin.profitInr < 0 ? 'loss' : 'profit'} ${formatInr(fin.profitInr, 'lakhs')} (raw: ${acc.revenue} / ${acc.profit} ${acc.unit}).`
            : `Raw: ${acc.revenue} / ${acc.profit} ${acc.unit}.`;
          break;
        }
        case 'Annual return': {
          const ar = f.typed as { financial_year: string; shareholders: number };
          type = 'annual_return';
          title = `Annual return — FY ${ar.financial_year}`;
          description = `Reported ${ar.shareholders} shareholders.`;
          break;
        }
        case 'Share allotment': {
          const sa = f.typed as ShareAllotmentFiling;
          type = 'share_allotment';
          const implied = sa.shares > 0 ? sa.raised_inr / sa.shares : null;
          title = 'Share allotment';
          description = `Allotted ${sa.shares.toLocaleString('en-IN')} shares raising ${formatInr(sa.raised_inr, 'lakhs')}${implied ? ` (implied ${formatInr(implied, 'rupees')}/share)` : ''}.`;
          break;
        }
        case 'Loan registered': {
          const lr = f.typed as LoanRegisteredFiling;
          type = 'loan';
          title = `Loan registered — ${lr.lender}`;
          description = `${formatInr(lr.amount_inr, 'crores')} loan facility registered.`;
          break;
        }
        case 'Loan repaid': {
          const lp = f.typed as LoanRepaidFiling;
          type = 'loan';
          title = `Loan repaid — ${lp.lender}`;
          description = `${formatInr(lp.amount_inr, 'crores')} repayment recorded${hasConflict ? ' (conflicting date — review required)' : ''}.`;
          break;
        }
        case 'Director left': {
          const dl = f.typed as DirectorLeftFiling;
          type = 'director';
          title = `Director exited — ${dl.name}`;
          description = `${dl.name} stepped down from the board.`;
          break;
        }
        case 'Director joined': {
          const dj = f.typed as DirectorJoinedFiling;
          type = 'director';
          title = `Director joined — ${dj.name}`;
          description = `${dj.name} joined the board.`;
          break;
        }
        default: {
          type = 'unknown';
          title = `Unrecognized form: ${f.form}`;
          description = `Preserved verbatim without specialized parsing.`;
        }
      }
    }

    let statusBadge: TimelineEvent['statusBadge'] = 'canonical';
    if (f.resolutionStatus === 'invalid_schema') statusBadge = 'invalid';
    else if (f.resolutionStatus === 'duplicate_dropped') statusBadge = 'duplicate';
    else if (f.resolutionStatus === 'superseded_revision') statusBadge = 'superseded';
    else if (hasConflict) statusBadge = 'conflict';
    else if (!f.isKnownForm) statusBadge = 'unknown';
    else if (f.normalizedFinancials?.isRevised) statusBadge = 'revised';
    else if (linkedAnomalyIds.length > 0) statusBadge = 'warning';

    return {
      id: `evt-${f.id ?? 'noid'}-idx${f.rawIndex}`,
      date: f.normalizedFiledDate,
      rawDate: f.rawFiledDate,
      fy: f.effectiveFy,
      fySource: f.fySource,
      type,
      title,
      description,
      sourceFilingId: f.id,
      rawIndex: f.rawIndex,
      statusBadge,
      anomalyIds: linkedAnomalyIds,
    };
  });

  // Sort chronologically by normalized filing date WITHOUT mutating source record order
  events.sort((a, b) => {
    if (a.date && b.date) {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.rawIndex - b.rawIndex;
    }
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.rawIndex - b.rawIndex;
  });

  return events;
}

/**
 * Pure, deterministic ingestion and analysis pipeline.
 * Accepts either raw JSON text or an already-parsed object without mutating it.
 */
export function analyzeFilingsJson(rawJsonText: string): CompanyAnalysis {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJsonText);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown JSON parse error';
    return createEmptyAnalysis('malformed_json', rawJsonText, [
      {
        id: 'anom-malformed_json-root',
        ruleCode: 'malformed_json',
        category: 'data_error',
        severity: 'critical',
        title: 'Malformed JSON input',
        explanation: `The supplied input could not be parsed as valid JSON (${message}).`,
        detectionReason: 'JSON.parse threw a syntax error.',
        handlingDecision: 'Halted analysis safely and returned an empty structured result.',
        affectsCalculations: true,
        calculationImpact: 'No records could be processed.',
        verificationStatus: 'verified_from_source',
        affectedFilingIds: [],
        rawIndices: [],
        financialYears: [],
        evidence: { error: message },
      },
    ]);
  }

  return analyzeParsedDataset(parsed, rawJsonText);
}

export function analyzeParsedDataset(
  parsedInput: unknown,
  rawTextOverride?: string,
): CompanyAnalysis {
  const rawText = rawTextOverride ?? JSON.stringify(parsedInput, null, 2);

  const envCheck = DatasetEnvelopeSchema.safeParse(parsedInput);
  if (!envCheck.success) {
    const details = envCheck.error.issues
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .join('; ');
    return createEmptyAnalysis('invalid_metadata', rawText, [
      {
        id: 'anom-invalid_dataset_metadata-root',
        ruleCode: 'invalid_dataset_metadata',
        category: 'data_error',
        severity: 'critical',
        title: 'Invalid dataset envelope metadata',
        explanation: `The input JSON does not contain valid company metadata or a filings array (${details}).`,
        detectionReason: 'Failed DatasetEnvelopeSchema validation.',
        handlingDecision: 'Halted safely without throwing an uncaught exception.',
        affectsCalculations: true,
        calculationImpact: 'No filings could be analyzed.',
        verificationStatus: 'verified_from_source',
        affectedFilingIds: [],
        rawIndices: [],
        financialYears: [],
        evidence: { errors: details },
      },
    ]);
  }

  // Deep-clone and freeze raw input so caller/engine can never mutate original source
  const frozenEnvelope = deepFreeze(
    JSON.parse(JSON.stringify(envCheck.data)) as Record<string, unknown>,
  );
  const company = frozenEnvelope.company as string;
  const note = typeof frozenEnvelope.note === 'string' ? frozenEnvelope.note : null;
  const extraTopLevelKeys = Object.keys(frozenEnvelope).filter(
    (k) => !TOP_LEVEL_KNOWN_KEYS.has(k),
  );
  const rawFilings = frozenEnvelope.filings as unknown[];

  if (rawFilings.length === 0) {
    return createEmptyAnalysis(
      'empty',
      rawText,
      [
        {
          id: 'anom-empty_dataset-root',
          ruleCode: 'empty_dataset',
          category: 'warning',
          severity: 'info',
          title: 'Dataset contains zero filing records',
          explanation: `${company} has an empty filings array. No financial metrics or timeline events can be generated.`,
          detectionReason: 'filings.length === 0.',
          handlingDecision: 'Returned empty structured analysis safely.',
          affectsCalculations: false,
          calculationImpact: 'No financial years to calculate.',
          verificationStatus: 'verified_from_source',
          affectedFilingIds: [],
          rawIndices: [],
          financialYears: [],
          evidence: { filingCount: 0 },
        },
      ],
      { company, note, extraTopLevelKeys },
    );
  }

  // Per-record validation & normalization (never reject whole dataset for 1 bad record)
  const recordAnomalies: AnomalyRecord[] = [];
  const normalizedFilings: NormalizedFiling[] = rawFilings.map((item, rawIndex) => {
    const rawObj: Record<string, unknown> =
      typeof item === 'object' && item !== null && !Array.isArray(item)
        ? (item as Record<string, unknown>)
        : { _rawValue: item };

    const val = validateFilingRecord(item);
    const parsedDate = parseFilingDate(rawObj.filed);
    const rawId = typeof rawObj.id === 'string' && rawObj.id.trim() ? rawObj.id.trim() : null;
    const rawForm = typeof rawObj.form === 'string' && rawObj.form.trim() ? rawObj.form.trim() : 'Unknown';
    const reportedFy =
      typeof rawObj.financial_year === 'string' && rawObj.financial_year.trim()
        ? rawObj.financial_year.trim()
        : null;
    const isReportedFyValid = isValidFinancialYear(reportedFy);
    const derivedFy = deriveIndianFyFromIsoDate(parsedDate.normalized);

    const effectiveFy = isReportedFyValid ? reportedFy : derivedFy;
    const fySource: NormalizedFiling['fySource'] = isReportedFyValid
      ? 'reported'
      : derivedFy !== null
        ? 'derived_from_filed_date'
        : 'unknown';

    let normalizedFinancials: NormalizedFiling['normalizedFinancials'] = null;
    if (val.success && val.typed?.form === 'Accounts') {
      const acc = val.typed as AccountsFiling;
      normalizedFinancials = {
        reportedUnit: acc.unit,
        reportedRevenue: acc.revenue,
        reportedProfit: acc.profit,
        revenueInr: convertToInr(acc.revenue, acc.unit),
        profitInr: convertToInr(acc.profit, acc.unit),
        isRevised: typeof acc.note === 'string' && /revised/i.test(acc.note),
        note: acc.note ?? null,
      };
    }

    if (!val.success) {
      const ruleCode = val.hasInvalidFinancialValue
        ? 'invalid_financial_value'
        : 'invalid_record_schema';
      recordAnomalies.push({
        id: `anom-${ruleCode}-${rawId ?? 'noid'}-idx${rawIndex}`,
        ruleCode,
        category: 'data_error',
        severity: val.hasInvalidFinancialValue ? 'critical' : 'high',
        title: val.hasInvalidFinancialValue
          ? `Invalid financial value in ${rawId ?? `record #${rawIndex}`}`
          : `Schema error in ${rawId ?? `record #${rawIndex}`}`,
        explanation: `Record at raw index ${rawIndex} (${rawForm}) failed validation: ${val.errors.join('; ')}. Preserved verbatim in the explorer and excluded from canonical calculations.`,
        detectionReason: val.errors.join(' | '),
        handlingDecision: 'Isolated invalid record so the rest of the dataset still processes cleanly.',
        affectsCalculations: true,
        calculationImpact: 'Excluded from canonical financial metrics and aggregations.',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: rawId ? [rawId] : [],
        rawIndices: [rawIndex],
        financialYears: effectiveFy ? [effectiveFy] : [],
        evidence: { errors: val.errors.join('; '), form: rawForm },
      });
    }

    return {
      rawIndex,
      id: rawId,
      numericId: parseNumericFilingId(rawId),
      form: rawForm,
      isKnownForm: val.isKnownForm,
      raw: rawObj,
      typed: val.typed,
      validationErrors: val.errors,
      rawFiledDate: parsedDate.raw,
      normalizedFiledDate: parsedDate.normalized,
      dateFormat: parsedDate.format,
      reportedFy,
      isReportedFyValid,
      derivedFyFromFiledDate: derivedFy,
      effectiveFy,
      fySource,
      resolutionStatus: !val.success
        ? 'invalid_schema'
        : !val.isKnownForm
          ? 'unknown_form'
          : 'canonical',
      canonicalRepresentativeIndex: val.success ? rawIndex : null,
      resolutionReason: !val.success
        ? `Validation failed: ${val.errors.join('; ')}`
        : !val.isKnownForm
          ? 'Unknown form type preserved verbatim.'
          : null,
      extraFields: val.extraFields,
      normalizedFinancials,
    };
  });

  const dedupe = resolveDuplicatesAndRevisions(normalizedFilings);
  const metrics = computeMetrics(dedupe.filings, dedupe);
  const anomalies = detectAnomalies(
    dedupe.filings,
    [...recordAnomalies, ...dedupe.anomalies],
    metrics,
  );
  const timeline = buildTimeline(dedupe.filings, anomalies);
  const { executiveNarrative, yearNarratives } = buildNarratives(
    company,
    metrics,
    anomalies,
    timeline,
  );

  const uniqueFilingIds = new Set(
    dedupe.filings.map((f) => f.id).filter((x): x is string => x !== null),
  ).size;
  const dataErrors = anomalies.filter((a) => a.category === 'data_error').length;
  const warnings = anomalies.filter((a) => a.category === 'warning').length;
  const businessObservations = anomalies.filter((a) => a.category === 'business_observation').length;
  const hasAnyWarningOrError = dataErrors > 0 || warnings > 0;

  return {
    ingestionStatus: hasAnyWarningOrError ? 'ok_with_warnings' : 'ok',
    rawText,
    metadata: { company, note, extraTopLevelKeys },
    counts: {
      rawRecords: dedupe.filings.length,
      uniqueFilingIds,
      validRecords: dedupe.filings.filter((f) => f.resolutionStatus !== 'invalid_schema').length,
      invalidRecords: dedupe.filings.filter((f) => f.resolutionStatus === 'invalid_schema').length,
      unknownFormRecords: dedupe.filings.filter((f) => f.resolutionStatus === 'unknown_form').length,
      duplicateRecordsDropped: dedupe.filings.filter((f) => f.resolutionStatus === 'duplicate_dropped').length,
      supersededRevisions: dedupe.filings.filter((f) => f.resolutionStatus === 'superseded_revision').length,
      unresolvedConflicts: dedupe.filings.filter((f) => f.resolutionStatus === 'conflict_unresolved').length,
      financialYearsInSpan: metrics.financialYears.length,
      reportedAccountsYears: metrics.financialYears.filter((fy) => fy.status === 'reported').length,
      missingAccountsYears: metrics.financialYears.filter((fy) => fy.status === 'missing_accounts').length,
      presentAnnualReturns: metrics.financialYears.filter((fy) => fy.annualReturn !== null).length,
      missingAnnualReturns: metrics.financialYears.filter((fy) => fy.annualReturn === null).length,
      dataErrors,
      warnings,
      businessObservations,
    },
    normalizedFilings: dedupe.filings,
    financialYears: metrics.financialYears,
    filingLagBaseline: metrics.filingLagBaseline,
    longHorizonMetrics: metrics.longHorizonMetrics,
    governance: metrics.governance,
    anomalies,
    timeline,
    executiveNarrative,
    yearNarratives,
  };
}
