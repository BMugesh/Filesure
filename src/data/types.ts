export type MonetaryUnit = 'rupees' | 'lakhs' | 'crores';

export type KnownFormType =
  | 'Incorporation'
  | 'Accounts'
  | 'Annual return'
  | 'Share allotment'
  | 'Loan registered'
  | 'Loan repaid'
  | 'Director left'
  | 'Director joined';

export interface BaseRawFiling {
  id: string;
  form: string;
  filed: string;
  financial_year: string | null;
  [extraKey: string]: unknown;
}

export interface IncorporationFiling extends BaseRawFiling {
  form: 'Incorporation';
  directors: string[];
  capital_inr: number;
}

export interface AccountsFiling extends BaseRawFiling {
  form: 'Accounts';
  financial_year: string;
  unit: MonetaryUnit;
  revenue: number;
  profit: number;
  note?: string;
}

export interface AnnualReturnFiling extends BaseRawFiling {
  form: 'Annual return';
  financial_year: string;
  shareholders: number;
}

export interface ShareAllotmentFiling extends BaseRawFiling {
  form: 'Share allotment';
  shares: number;
  raised_inr: number;
}

export interface LoanRegisteredFiling extends BaseRawFiling {
  form: 'Loan registered';
  lender: string;
  amount_inr: number;
}

export interface LoanRepaidFiling extends BaseRawFiling {
  form: 'Loan repaid';
  lender: string;
  amount_inr: number;
}

export interface DirectorLeftFiling extends BaseRawFiling {
  form: 'Director left';
  name: string;
}

export interface DirectorJoinedFiling extends BaseRawFiling {
  form: 'Director joined';
  name: string;
}

export interface UnknownFiling extends BaseRawFiling {
  form: string;
}

export type KnownFiling =
  | IncorporationFiling
  | AccountsFiling
  | AnnualReturnFiling
  | ShareAllotmentFiling
  | LoanRegisteredFiling
  | LoanRepaidFiling
  | DirectorLeftFiling
  | DirectorJoinedFiling;

export type RawFilingRecord = KnownFiling | UnknownFiling;

export interface RawDataset {
  company: string;
  note?: string;
  filings: RawFilingRecord[];
  [extraKey: string]: unknown;
}

export type DateFormatDetected = 'iso' | 'dmy_slash' | 'invalid';

export type RecordResolutionStatus =
  | 'canonical'
  | 'duplicate_dropped'
  | 'superseded_revision'
  | 'conflict_unresolved'
  | 'invalid_schema'
  | 'unknown_form';

export type AnomalyCategory = 'data_error' | 'warning' | 'business_observation';

export type AnomalySeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type VerificationStatus =
  | 'verified_from_source'
  | 'normalized_deterministically'
  | 'unverified_requires_review'
  | 'observation';

export type AnomalyRuleCode =
  | 'malformed_json'
  | 'invalid_dataset_metadata'
  | 'empty_dataset'
  | 'duplicate_exact_id'
  | 'duplicate_conflicting_id'
  | 'mixed_date_format'
  | 'invalid_date'
  | 'invalid_financial_year'
  | 'mixed_financial_units'
  | 'revised_filing'
  | 'conflicting_accounts_no_revision_note'
  | 'suspected_unit_mismatch'
  | 'missing_accounts_fy'
  | 'missing_annual_return'
  | 'loan_chronological_conflict'
  | 'loan_unpaired_event'
  | 'filing_id_sequence_inversion'
  | 'late_filing_pattern'
  | 'negative_profit'
  | 'profit_to_loss_swing'
  | 'unusual_revenue_change'
  | 'partial_initial_year'
  | 'invalid_financial_value'
  | 'invalid_record_schema'
  | 'unknown_filing_type';

export interface NormalizedFinancialValues {
  reportedUnit: MonetaryUnit;
  reportedRevenue: number;
  reportedProfit: number;
  revenueInr: number;
  profitInr: number;
  isRevised: boolean;
  note: string | null;
}

export interface NormalizedFiling {
  rawIndex: number;
  id: string | null;
  numericId: number | null;
  form: string;
  isKnownForm: boolean;
  raw: Readonly<Record<string, unknown>>;
  typed: RawFilingRecord | null;
  validationErrors: string[];
  rawFiledDate: string | null;
  normalizedFiledDate: string | null;
  dateFormat: DateFormatDetected;
  reportedFy: string | null;
  isReportedFyValid: boolean;
  derivedFyFromFiledDate: string | null;
  effectiveFy: string | null;
  fySource: 'reported' | 'derived_from_filed_date' | 'unknown';
  resolutionStatus: RecordResolutionStatus;
  canonicalRepresentativeIndex: number | null;
  resolutionReason: string | null;
  extraFields: string[];
  normalizedFinancials: NormalizedFinancialValues | null;
}

export interface HypothesisPreview {
  label: string;
  disclaimer: string;
  assumedUnit: MonetaryUnit;
  revenueInr: number;
  profitInr: number;
  netMarginPct: number | null;
  neighborGeometricMeanInr: number;
  ratioVsAsFiled: number;
  pctDiffFromGeomMean: number;
}

export interface AnomalyRecord {
  id: string;
  ruleCode: AnomalyRuleCode;
  category: AnomalyCategory;
  severity: AnomalySeverity;
  title: string;
  explanation: string;
  detectionReason: string;
  handlingDecision: string;
  affectsCalculations: boolean;
  calculationImpact: string;
  verificationStatus: VerificationStatus;
  affectedFilingIds: string[];
  rawIndices: number[];
  financialYears: string[];
  evidence: Record<string, string | number | boolean | null>;
  hypothesis?: HypothesisPreview;
}

export interface RevisionDelta {
  previousFilingId: string;
  previousRawIndex: number;
  previousFiledDate: string | null;
  revisedFiledDate: string | null;
  daysBetweenFilings: number | null;
  previousRevenueInr: number;
  previousProfitInr: number;
  revenueDiffInr: number;
  revenueDiffPct: number | null;
  profitDiffInr: number;
  profitDiffPct: number | null;
  previousMarginPct: number | null;
  revisedMarginPct: number | null;
  marginDiffPp: number | null;
}

export interface FinancialYearResult {
  fy: string;
  status: 'reported' | 'missing_accounts' | 'conflict_excluded';
  isPartialOperatingYear: boolean;
  operatingDays: number | null;
  accounts: {
    canonicalFilingId: string;
    canonicalRawIndex: number;
    filedDate: string | null;
    rawFiledDate: string | null;
    dateFormat: DateFormatDetected;
    supersededFilingIds: string[];
    duplicateRawIndices: number[];
    reportedUnit: MonetaryUnit;
    reportedRevenue: number;
    reportedProfit: number;
    revenueInr: number;
    profitInr: number;
    netMarginPct: number | null;
    filingLagDaysFromFyEnd: number | null;
    isRevised: boolean;
    note: string | null;
    revisionDelta: RevisionDelta | null;
  } | null;
  conflictingRawIndices: number[];
  comparisons: {
    priorFyWithData: string | null;
    gapYears: number | null;
    isTrueYoY: boolean;
    yoyRevenuePct: number | null;
    yoyProfitDiffInr: number | null;
    yoyProfitPct: number | null;
    multiYearRevenuePct: number | null;
    multiYearRevenueCagrPct: number | null;
    multiYearProfitDiffInr: number | null;
    comparisonWarning: string | null;
  };
  annualReturn: {
    filingId: string;
    rawIndex: number;
    shareholders: number;
    filedDate: string | null;
  } | null;
  suspectedUnitHypothesis: HypothesisPreview | null;
  anomalyIds: string[];
}

export interface LoanLifecycle {
  id: string;
  lender: string;
  amountInr: number;
  status: 'repaid' | 'active_or_unrepaid' | 'conflicting_dates' | 'unpaired_repayment';
  registered: {
    filingId: string;
    rawIndex: number;
    filedDate: string | null;
    rawFiledDate: string | null;
    numericId: number | null;
  } | null;
  repaid: {
    filingId: string;
    rawIndex: number;
    filedDate: string | null;
    rawFiledDate: string | null;
    numericId: number | null;
  } | null;
  daysBetweenRegistrationAndRepayment: number | null;
  note: string;
}

export interface DirectorTenureEvent {
  name: string;
  action: 'appointed_at_incorporation' | 'joined' | 'left';
  date: string | null;
  rawDate: string | null;
  filingId: string | null;
  rawIndex: number;
}

export interface ShareAllotmentSummary {
  filingId: string | null;
  rawIndex: number;
  date: string | null;
  shares: number;
  raisedInr: number;
  impliedPricePerShareInr: number | null;
  note: string;
}

export interface GovernanceSummary {
  incorporation: {
    filingId: string | null;
    rawIndex: number;
    date: string | null;
    capitalInr: number;
    capitalTypeNote: string;
    initialDirectors: string[];
  } | null;
  currentKnownDirectors: string[];
  directorEvents: DirectorTenureEvent[];
  shareholderHistory: Array<{
    fy: string;
    shareholders: number | null;
    filingId: string | null;
    rawIndex: number | null;
  }>;
  shareAllotments: ShareAllotmentSummary[];
  loans: LoanLifecycle[];
}

export interface TimelineEvent {
  id: string;
  date: string | null;
  rawDate: string | null;
  fy: string | null;
  fySource: 'reported' | 'derived_from_filed_date' | 'unknown';
  type:
    | 'incorporation'
    | 'accounts'
    | 'annual_return'
    | 'share_allotment'
    | 'loan'
    | 'director'
    | 'unknown';
  title: string;
  description: string;
  sourceFilingId: string | null;
  rawIndex: number;
  statusBadge:
    | 'canonical'
    | 'revised'
    | 'superseded'
    | 'duplicate'
    | 'conflict'
    | 'warning'
    | 'invalid'
    | 'unknown';
  anomalyIds: string[];
}

export interface FilingLagBaseline {
  sampleSize: number;
  medianDaysAfterFyEnd: number | null;
  minDaysAfterFyEnd: number | null;
  maxDaysAfterFyEnd: number | null;
}

export interface LongHorizonMetrics {
  startToLatest: {
    fromFy: string;
    toFy: string;
    years: number;
    revenueMultiple: number | null;
    revenueCagrPct: number | null;
    isStartPartialYear: boolean;
  } | null;
  firstFullYearToLatest: {
    fromFy: string;
    toFy: string;
    years: number;
    revenueMultiple: number | null;
    revenueCagrPct: number | null;
  } | null;
  latestCleanTwoYearBridge: {
    fromFy: string;
    toFy: string;
    years: number;
    revenueDiffInr: number;
    revenuePct: number | null;
    revenueCagrPct: number | null;
    profitDiffInr: number;
    profitPct: number | null;
  } | null;
}

export interface YearNarrative {
  fy: string;
  headline: string;
  summary: string;
  highlights: string[];
  sourceFilingIds: string[];
}

export interface ExecutiveNarrative {
  headline: string;
  bullets: Array<{
    text: string;
    sourceFilingIds: string[];
  }>;
  cautionBanner: string | null;
}

export interface CompanyAnalysis {
  ingestionStatus: 'ok' | 'ok_with_warnings' | 'empty' | 'malformed_json' | 'invalid_metadata';
  rawText: string;
  metadata: {
    company: string | null;
    note: string | null;
    extraTopLevelKeys: string[];
  };
  counts: {
    rawRecords: number;
    uniqueFilingIds: number;
    validRecords: number;
    invalidRecords: number;
    unknownFormRecords: number;
    duplicateRecordsDropped: number;
    supersededRevisions: number;
    unresolvedConflicts: number;
    financialYearsInSpan: number;
    reportedAccountsYears: number;
    missingAccountsYears: number;
    presentAnnualReturns: number;
    missingAnnualReturns: number;
    dataErrors: number;
    warnings: number;
    businessObservations: number;
  };
  normalizedFilings: NormalizedFiling[];
  financialYears: FinancialYearResult[];
  filingLagBaseline: FilingLagBaseline;
  longHorizonMetrics: LongHorizonMetrics;
  governance: GovernanceSummary;
  anomalies: AnomalyRecord[];
  timeline: TimelineEvent[];
  executiveNarrative: ExecutiveNarrative;
  yearNarratives: YearNarrative[];
}
