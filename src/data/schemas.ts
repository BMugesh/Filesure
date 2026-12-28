import { z } from 'zod';
import type { KnownFormType, RawFilingRecord } from './types';

export const KNOWN_FORM_TYPES: ReadonlySet<string> = new Set<KnownFormType>([
  'Incorporation',
  'Accounts',
  'Annual return',
  'Share allotment',
  'Loan registered',
  'Loan repaid',
  'Director left',
  'Director joined',
]);

export const MonetaryUnitSchema = z.enum(['rupees', 'lakhs', 'crores']);

const finiteNumber = z.number().refine((v) => Number.isFinite(v), {
  message: 'Must be a finite number',
});

const nonNegativeFiniteNumber = finiteNumber.refine((v) => v >= 0, {
  message: 'Must be a non-negative finite number',
});

const positiveInteger = finiteNumber
  .refine((v) => Number.isInteger(v) && v >= 0, {
    message: 'Must be a non-negative integer',
  });

const BaseFilingSchema = z
  .object({
    id: z.string().trim().min(1, 'Filing id is required'),
    form: z.string().trim().min(1, 'Form type is required'),
    filed: z.string().trim().min(1, 'Filed date is required'),
    financial_year: z.string().trim().min(1).nullable(),
  })
  .passthrough();

export const IncorporationSchema = BaseFilingSchema.extend({
  form: z.literal('Incorporation'),
  directors: z.array(z.string().trim().min(1)).min(1, 'At least one director is required'),
  capital_inr: nonNegativeFiniteNumber,
}).passthrough();

export const AccountsSchema = BaseFilingSchema.extend({
  form: z.literal('Accounts'),
  financial_year: z.string().trim().min(1, 'Accounts filing requires financial_year'),
  unit: MonetaryUnitSchema,
  revenue: nonNegativeFiniteNumber,
  profit: finiteNumber, // Negative profit (net loss) is valid
  note: z.string().optional(),
}).passthrough();

export const AnnualReturnSchema = BaseFilingSchema.extend({
  form: z.literal('Annual return'),
  financial_year: z.string().trim().min(1, 'Annual return requires financial_year'),
  shareholders: positiveInteger,
}).passthrough();

export const ShareAllotmentSchema = BaseFilingSchema.extend({
  form: z.literal('Share allotment'),
  shares: positiveInteger,
  raised_inr: nonNegativeFiniteNumber,
}).passthrough();

export const LoanRegisteredSchema = BaseFilingSchema.extend({
  form: z.literal('Loan registered'),
  lender: z.string().trim().min(1, 'Lender name is required'),
  amount_inr: nonNegativeFiniteNumber,
}).passthrough();

export const LoanRepaidSchema = BaseFilingSchema.extend({
  form: z.literal('Loan repaid'),
  lender: z.string().trim().min(1, 'Lender name is required'),
  amount_inr: nonNegativeFiniteNumber,
}).passthrough();

export const DirectorLeftSchema = BaseFilingSchema.extend({
  form: z.literal('Director left'),
  name: z.string().trim().min(1, 'Director name is required'),
}).passthrough();

export const DirectorJoinedSchema = BaseFilingSchema.extend({
  form: z.literal('Director joined'),
  name: z.string().trim().min(1, 'Director name is required'),
}).passthrough();

export const UnknownFilingSchema = BaseFilingSchema.passthrough();

export const DatasetEnvelopeSchema = z
  .object({
    company: z.string().trim().min(1, 'Company name is required'),
    note: z.string().optional(),
    filings: z.array(z.unknown()),
  })
  .passthrough();

const KNOWN_FIELD_MAP: Record<string, ReadonlySet<string>> = {
  Incorporation: new Set(['id', 'form', 'filed', 'financial_year', 'directors', 'capital_inr']),
  Accounts: new Set([
    'id',
    'form',
    'filed',
    'financial_year',
    'unit',
    'revenue',
    'profit',
    'note',
  ]),
  'Annual return': new Set(['id', 'form', 'filed', 'financial_year', 'shareholders']),
  'Share allotment': new Set(['id', 'form', 'filed', 'financial_year', 'shares', 'raised_inr']),
  'Loan registered': new Set(['id', 'form', 'filed', 'financial_year', 'lender', 'amount_inr']),
  'Loan repaid': new Set(['id', 'form', 'filed', 'financial_year', 'lender', 'amount_inr']),
  'Director left': new Set(['id', 'form', 'filed', 'financial_year', 'name']),
  'Director joined': new Set(['id', 'form', 'filed', 'financial_year', 'name']),
};

export const TOP_LEVEL_KNOWN_KEYS = new Set(['company', 'note', 'filings']);

const FORM_SCHEMAS: Record<KnownFormType, z.ZodTypeAny> = {
  Incorporation: IncorporationSchema,
  Accounts: AccountsSchema,
  'Annual return': AnnualReturnSchema,
  'Share allotment': ShareAllotmentSchema,
  'Loan registered': LoanRegisteredSchema,
  'Loan repaid': LoanRepaidSchema,
  'Director left': DirectorLeftSchema,
  'Director joined': DirectorJoinedSchema,
};

export interface FilingValidationResult {
  success: boolean;
  isKnownForm: boolean;
  typed: RawFilingRecord | null;
  errors: string[];
  extraFields: string[];
  hasInvalidFinancialValue: boolean;
}

export function validateFilingRecord(record: unknown): FilingValidationResult {
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    return {
      success: false,
      isKnownForm: false,
      typed: null,
      errors: ['Record must be a plain JSON object'],
      extraFields: [],
      hasInvalidFinancialValue: false,
    };
  }

  const obj = record as Record<string, unknown>;
  const rawForm = typeof obj.form === 'string' ? obj.form.trim() : '';
  const isKnownForm = KNOWN_FORM_TYPES.has(rawForm);

  const schema = isKnownForm
    ? FORM_SCHEMAS[rawForm as KnownFormType]
    : UnknownFilingSchema;

  const parsed = schema.safeParse(obj);
  const knownKeys = KNOWN_FIELD_MAP[rawForm] ?? new Set(['id', 'form', 'filed', 'financial_year']);
  const extraFields = Object.keys(obj).filter((k) => !knownKeys.has(k));

  if (!parsed.success) {
    const errors = parsed.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join('.') : 'record';
      return `${path}: ${issue.message}`;
    });
    const financialFields = new Set(['revenue', 'profit', 'unit', 'capital_inr', 'raised_inr', 'amount_inr']);
    const hasInvalidFinancialValue = parsed.error.issues.some((issue) =>
      issue.path.some((seg) => financialFields.has(String(seg))),
    );
    return {
      success: false,
      isKnownForm,
      typed: null,
      errors,
      extraFields,
      hasInvalidFinancialValue,
    };
  }

  return {
    success: true,
    isKnownForm,
    typed: parsed.data as RawFilingRecord,
    errors: [],
    extraFields,
    hasInvalidFinancialValue: false,
  };
}

export function deepFreeze<T>(value: T): Readonly<T> {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Object.isFrozen(value)) {
    return value;
  }
  Object.freeze(value);
  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreeze(item);
    }
  } else {
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}
