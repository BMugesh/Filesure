# Phase 01 — Requirements, Data Modelling and Architecture

## Objective

Analyse the FileSure take-home assignment and the immutable reference dataset ([filings.json](file:///c:/Mugi/Projects/Filesure/filings.json) for **Tarangini Packaging Private Limited**), and produce a complete, decision-complete technical implementation blueprint covering requirements, dataset audit, TypeScript/Zod schemas, anomaly-handling rules, financial methodology, modular architecture, UI/UX planning, repository structure, testing strategy, risks, and assumptions — **without implementing application code or modifying source data**.

---

## Executive Summary

Tarangini Packaging Private Limited is a **fictional** Indian private limited company represented by **19 raw MCA-style filing records** (`18` unique IDs, `8` form types, `9` financial years from `FY 2016-17` through `FY 2024-25`).

While the underlying business arc appears to grow substantially from incorporation (`2016-07-11`, ₹18.40 L partial-year revenue) to `FY 2024-25` (₹1,124.60 L / ₹11.25 Cr revenue, ₹102.30 L profit), a rigorous audit reveals **critical data-integrity problems** that would mislead a reader if visualized naively:

- **Duplicate filing with mixed date format (`S1081`, raw indices `6` & `7`):** Same `id`, `form`, `financial_year`, and financial figures, filed as `"29/10/2019"` and `"2019-10-29"`.
- **Mixed monetary units:** `Accounts` filings mix `rupees` (`S1014`), `lakhs` (7 records), and `crores` (`S1204`); non-`Accounts` filings store explicit `*_inr` fields.
- **Suspected unit mislabeling (`S1239`, `FY 2023-24`):** Reported as `8.91 lakhs` revenue and `0.77 lakhs` profit (**8.64% margin**), sandwiched between `S1204` (`₹638.00 L`, 8.46%) and `S1266` (`₹1,124.60 L`, 9.10%). As-filed, revenue drops `−98.60%` then rebounds `+12,521.77%`. We **must not** assume it is wrong or silently rewrite it to `crores`.
- **Chronological loan impossibility (`S1190` vs `S1102`):** Sample Bank loan (`₹1.20 Cr`) is recorded as repaid on `2019-06-30` — **204 days before** it was registered on `2020-01-20`. Filing-ID sequence (`S1190` between `S1171` [`2022-12-15`] and `S1204` [`2023-10-29`]) is a clue only, not a confirmed correction.
- **Revised financial statement (`S1171` revising `S1166`, `FY 2021-22`):** Revenue `+₹10.00 L` (`+2.48%`), profit `−₹1.70 L` (`−5.40%`), margin `−0.60 pp`.
- **Missing filing periods:** `FY 2020-21` has no `Accounts` or `Annual return` (this does **not** prove the company did not operate; two director filings occurred during that FY). Six of nine FYs lack an `Annual return`.
- **Late filing relative to company cadence (`S1129`, `FY 2019-20`):** Filed `2021-01-12` (**287 days** after FY end vs **212-day median** for the other 7 initial `Accounts` filings).
- **Filing-ID inversions:** Both `S1190` (major) and `S1129` vs `S1130`/`S1131` (minor 41-day inversion).

**Architectural Approach:** Build a zero-backend, deterministic **React + TypeScript + Vite + Tailwind CSS + Recharts + Zod + Lucide + Vitest** web app whose data engine uses **generic, rule-based detectors** (zero hardcoded filing IDs), **exact integer INR** internal normalization, immutable raw-record provenance, and strict separation of **data errors**, **warnings**, and **business observations**.

---

## 1. Requirements Analysis

### 1.1 Target Users & Core Problems

| Persona | Primary Goal | Core Pain Point with Raw MCA Filings | What They Need Immediately |
|---|---|---|---|
| **Business Owner / Founder** | Quickly grasp company health, growth trajectory, and credibility signals for customers/partners. | Raw JSON/PDF forms mix units (`rupees`, `lakhs`, `crores`), repeat entries, and bury milestones across years. | Plain-English year-by-year story, clear revenue/profit trend chart, concise red-flag summary. |
| **Chartered Accountant (CA)** | Reconcile financial periods, verify unit consistency, inspect revisions, and audit calculations. | Mixed units, revised statements (`S1166`→`S1171`), missing FYs (`2020-21`), and ~100× scale jumps (`S1239`) distort YoY ratios. | Exact INR normalization, transparent revision diffs, explicit YoY vs 2-year delta rules, raw JSON/table traceability, non-mutated source figures. |
| **Corporate Lawyer / Due-Diligence Counsel** | Verify governance, shareholding, charges/loans, filing sequence, and document gaps. | Chronological contradictions (`S1190` before `S1102`), duplicate IDs, non-ISO dates, missing annual returns, and unverified facts create compliance risk. | Clear separation between *facts filed*, *detected conflicts*, and *unverified clues*; source filing IDs linked to every claim; intact downloadable original JSON. |

### 1.2 Requirements Matrix

| ID | Type | Requirement | Priority | Acceptance Criteria |
|---|---|---|---|---|
| FR-01 | Functional | Transform company filings into a year-by-year company story (`FY 2016-17` to `FY 2024-25`). | Must | Every FY renders chronologically with grounded summary, financial metrics (or explicit missing state), events, and source filing IDs. |
| FR-02 | Functional | Visualize revenue and profit changes over time. | Must | Interactive responsive Recharts visuals show revenue, profit, net margin, explicit `FY 2020-21` gap (no fake interpolation), revision marker, and `S1239` anomaly annotation. |
| FR-03 | Functional | Support unit display switching (`₹ Lakhs`, `₹ Crores`, `Exact ₹ INR`) without changing underlying math. | Should | Switching unit updates all KPIs, axes, tooltips, and tables consistently from exact integer INR source values. |
| FR-04 | Functional | Support optional **unverified hypothesis preview** for suspected unit-mislabeling anomalies. | Should | Default view strictly displays as-filed values. Toggling overlays hypothetical scale reading visually distinguished (dashed/ghost) and clearly badged as unverified. |
| FR-05 | Functional | Detect and explain data errors, warnings, missing info, and unusual financial movements. | Must | Filterable anomaly register distinguishes `data_error`, `warning`, and `business_observation`, cites source IDs/raw indices, and explains handling and calculation impact. |
| FR-06 | Functional | Track corporate governance, equity, and loan lifecycle. | Must | Shows incorporation capital, director tenure/transitions, shareholder count changes (noting missing return years), share allotment (`S1077`), and Sample Bank loan conflict (`S1102`/`S1190`). |
| FR-07 | Functional | Provide searchable/filterable Original Filing Explorer showing raw vs normalized values. | Must | Displays all **19 original records** (including duplicate `S1081` and superseded `S1166`), supports filtering by form/FY/status/search, and opens raw JSON provenance details. |
| FR-08 | Functional | Allow users to download the original unmodified dataset as JSON. | Must | One-click download outputs a byte-identical or structurally equivalent unmodified copy of original `filings.json` (preferring verbatim raw text). |
| FR-09 | Functional | Preserve unknown filing types and extra metadata fields. | Must | Engine never crashes on or discards unknown `form` values or unrecognized top-level/record properties; surfaces them as warnings in the audit register. |
| NFR-01 | Non-Functional | Deterministic, reproducible calculations. | Must | Integer INR arithmetic; identical input always yields identical output, anomalies, and narratives; unit-tested with Vitest. |
| NFR-02 | Non-Functional | Zero backend, DB, auth, external MCA integration, or paid AI API. | Must | 100% client-side static bundle deployable to Vercel. |
| NFR-03 | Non-Functional | Desktop & mobile responsiveness (375px to 1440px+). | Must | No page-level horizontal overflow; tables scroll safely inside containers; charts resize cleanly; touch-friendly controls. |
| NFR-04 | Non-Functional | Traceability & zero hallucination. | Must | Every insight, metric, and issue references `sourceFilingIds[]` and `rawIndices[]`. No invented CIN, address, sector, face value, or corrected dates/units. |
| NFR-05 | Non-Functional | Accessibility & legibility. | Should | Semantic HTML, keyboard-operable filters/drawers, sufficient contrast, ARIA labels, never rely on color alone for loss/error states. |
| NFR-06 | Non-Functional | Code modularity & strict TypeScript typing. | Must | `strict: true`, zero `any` in core engine, pure decoupled modules under `src/data/`, clean UI components under `src/components/`. |

### 1.3 Mandatory Deliverables

1. Working responsive React + TypeScript web application demonstrating all FR/NFR items.
2. Intact `filings.json` downloadable from the app.
3. Automated unit and regression test suite (`Vitest`).
4. Six phase reports: `reports/phase-01-planning.md` through `reports/phase-06-submission.md`.
5. Deployed live prototype on Vercel backed by a GitHub repository (Phase 5).
6. Final README and demo/presentation package (Phase 6).

### 1.4 Expected User Journey — Understanding the Company in 60 Seconds

| Time Window | What the User Sees | Takeaway Achieved |
|---|---|---|
| **0–10 sec** | **Company Identity Header** (`Tarangini Packaging Private Limited`, clear *"Fictional Dataset"* badge, `19 raw / 18 unique filings · FY 2016-17 to FY 2024-25`, Download Original JSON button) + **Executive Summary strip**. | Immediately knows *who* the company is, *that* the data is fictional, the *time span*, and that raw source data is downloadable. |
| **10–25 sec** | **4–5 Headline KPI Cards** (Latest Rev `₹1,124.60 L`, Latest Profit `₹102.30 L`, Latest Margin `9.10%`, Data Health banner summarizing `2 Critical Data Errors · 1 Missing FY · 1 Revised Filing`). | Instantly grasps current scale, profitability, and **crucially** knows not to trust every headline chart bar blindly. |
| **25–40 sec** | **Interactive Financial Overview Chart** (Revenue & Profit by FY, explicit gap slot at `FY 2020-21`, amber/rose markers on `FY 2019-20` loss, `FY 2021-22` revision, and `FY 2023-24` suspected unit issue + 1-click toggle for hypothetical `crores` reading). | Visually sees the growth arc, the FY 2019-20 dip, the FY 2020-21 missing year, and the sudden FY 2023-24 discontinuity in seconds. |
| **40–60 sec** | **Concise 3–5 bullet Company Story Summary** + jump links into **Year-by-Year Timeline**, **Anomaly & Handling Register**, **Governance/Loan Status**, and **19-Record Original Explorer**. | Leaves the first minute understanding the business arc *and* every major caveat, with one-click proof behind any statement. |

---

## 2. Dataset Analysis

### 2.1 Top-Level Metadata

Source file: [filings.json](file:///c:/Mugi/Projects/Filesure/filings.json) (3,164 bytes, 167 lines, unmodified).

| Top-Level Key | JSON Type | Value / Summary | Notes |
|---|---|---|---|
| `note` | `string` | `"This company and every figure are made up."` | Must be surfaced visibly in the UI as a fictional-data disclaimer. |
| `company` | `string` | `"Tarangini Packaging Private Limited"` | Only company identifier present; **no CIN, address, NIC code, or email** exists. |
| `filings` | `array<object>` | **19 records** (raw indices `0`–`18`) | 18 unique `id` values (`S1081` appears twice). |

### 2.2 Filing Type & Field Inventory

Exact schema observed across all 19 records:

| `form` Value | Count | Raw Indices | Filing IDs | Fields & Observed Types | Nullable Fields |
|---|---:|---|---|---|---|
| `Incorporation` | 1 | `[0]` | `S1001` | `id:string`, `form:string`, `filed:string`, `financial_year:null`, `directors:string[]`, `capital_inr:number` | `financial_year` (`null`) |
| `Accounts` | 10 | `[1,3,6,7,9,12,13,15,17,18]` | `S1014`, `S1042`, `S1081`×2, `S1129`, `S1166`, `S1171`, `S1204`, `S1239`, `S1266` | `id:string`, `form:string`, `filed:string`, `financial_year:string`, `unit:string`, `revenue:number`, `profit:number`, `note?:string` (present only on `S1171`: `"Revised"`) | None (optional `note`) |
| `Annual return` | 3 | `[2,4,16]` | `S1015`, `S1043`, `S1205` | `id:string`, `form:string`, `filed:string`, `financial_year:string`, `shareholders:number` | None |
| `Share allotment` | 1 | `[5]` | `S1077` | `id:string`, `form:string`, `filed:string`, `financial_year:null`, `shares:number`, `raised_inr:number` | `financial_year` (`null`) |
| `Loan registered` | 1 | `[8]` | `S1102` | `id:string`, `form:string`, `filed:string`, `financial_year:null`, `lender:string`, `amount_inr:number` | `financial_year` (`null`) |
| `Director left` | 1 | `[10]` | `S1130` | `id:string`, `form:string`, `filed:string`, `financial_year:null`, `name:string` | `financial_year` (`null`) |
| `Director joined` | 1 | `[11]` | `S1131` | `id:string`, `form:string`, `filed:string`, `financial_year:null`, `name:string` | `financial_year` (`null`) |
| `Loan repaid` | 1 | `[14]` | `S1190` | `id:string`, `form:string`, `filed:string`, `financial_year:null`, `lender:string`, `amount_inr:number` | `financial_year` (`null`) |

### 2.3 Complete Record-by-Record Audit (All 19 Records)

| Idx | `id` | `form` | Raw `filed` | Date Format | `financial_year` | Key Payload | Observations |
|---:|---|---|---|---|---|---|---|
| 0 | `S1001` | Incorporation | `2016-07-11` | ISO | `null` | Directors: `Meera Joshi`, `Arvind Rao`; `capital_inr: 100000` | Falls within `FY 2016-17`. Capital type (authorized vs paid-up) unspecified. |
| 1 | `S1014` | Accounts | `2017-10-28` | ISO | `2016-17` | `rupees`: rev `1840000`, prof `-310000` | Partial FY (264 inclusive days); negative profit (−16.85%). Unit is `rupees`. |
| 2 | `S1015` | Annual return | `2017-11-26` | ISO | `2016-17` | `shareholders: 2` | Filed 29 days after `S1014`. |
| 3 | `S1042` | Accounts | `2018-10-30` | ISO | `2017-18` | `lakhs`: rev `96.4`, prof `4.1` | First full FY; unit switches to `lakhs`. |
| 4 | `S1043` | Annual return | `2018-11-29` | ISO | `2017-18` | `shareholders: 2` | Filed 30 days after `S1042`. |
| 5 | `S1077` | Share allotment | `2019-02-15` | ISO | `null` | `shares: 15000`, `raised_inr: 4500000` | Falls in `FY 2018-19`. Implied avg. issue price: `₹300/share` (face value unknown). |
| 6 | `S1081` | Accounts | `29/10/2019` | **Non-ISO** (`DD/MM/YYYY`) | `2018-19` | `lakhs`: rev `214.7`, prof `18.2` | **Duplicate ID & payload** with idx `7`; non-ISO date. |
| 7 | `S1081` | Accounts | `2019-10-29` | ISO | `2018-19` | `lakhs`: rev `214.7`, prof `18.2` | **Canonical representative** for `S1081` (ISO date). |
| 8 | `S1102` | Loan registered | `2020-01-20` | ISO | `null` | Lender: `Sample Bank`, `amount_inr: 12000000` | Falls in `FY 2019-20`. Conflicts chronologically with `S1190`. |
| 9 | `S1129` | Accounts | `2021-01-12` | ISO | `2019-20` | `lakhs`: rev `198.3`, prof `-22.6` | Loss (−₹22.60 L); filed **287 days** after FY end (+75 days vs median 212). Lower ID than `S1130`/`S1131` (41-day inversion). |
| 10 | `S1130` | Director left | `2020-12-02` | ISO | `null` | `name: "Arvind Rao"` | Falls in `FY 2020-21` (same day as `S1131`). |
| 11 | `S1131` | Director joined | `2020-12-02` | ISO | `null` | `name: "Farah Khan"` | Falls in `FY 2020-21` (replaces Arvind Rao on board). |
| 12 | `S1166` | Accounts | `2022-10-27` | ISO | `2021-22` | `lakhs`: rev `402.9`, prof `31.5` | **Superseded** by revised filing `S1171` 49 days later. |
| 13 | `S1171` | Accounts | `2022-12-15` | ISO | `2021-22` | `lakhs`: rev `412.9`, prof `29.8`, `note: "Revised"` | **Canonical `FY 2021-22`** figure. Rev `+₹10.00 L`, Prof `−₹1.70 L`. |
| 14 | `S1190` | Loan repaid | `2019-06-30` | ISO | `null` | Lender: `Sample Bank`, `amount_inr: 12000000` | **Chronological impossibility:** 204 days *before* `S1102` (`2020-01-20`). ID sits between `S1171` (`2022-12-15`) and `S1204` (`2023-10-29`). |
| 15 | `S1204` | Accounts | `2023-10-29` | ISO | `2022-23` | `crores`: rev `6.38`, prof `0.54` | Unit switches to `crores` (₹638.00 L / ₹54.00 L). |
| 16 | `S1205` | Annual return | `2023-11-28` | ISO | `2022-23` | `shareholders: 5` | Filed 30 days after `S1204`. Up from 2 in `FY 2017-18`. |
| 17 | `S1239` | Accounts | `2024-10-30` | ISO | `2023-24` | `lakhs`: rev `8.91`, prof `0.77` | **Suspected unit mislabeling** (`lakhs` vs `crores`). Margin (8.64%) aligns with neighbors (8.46%, 9.10%). Do **not** assume error or mutate. |
| 18 | `S1266` | Accounts | `2025-10-30` | ISO | `2024-25` | `lakhs`: rev `1124.6`, prof `102.3` | Latest filing; unit is `lakhs` (₹11.25 Cr / ₹1.02 Cr). |

### 2.4 Financial Units, Dates, Gaps & Chronology Summary

- **Financial units in `Accounts`:** `rupees` (`1` record), `lakhs` (`7` records), `crores` (`1` record? actually `1` record `S1204` — total `10` Accounts records: `S1014` rupees, `S1042`, `S1081`×2, `S1129`, `S1166`, `S1171`, `S1239`, `S1266` lakhs = 8 records! Good catch — let's double-check: 1 + 8 + 1 = 10!). Non-`Accounts` filings always use exact INR integer fields (`capital_inr`, `raised_inr`, `amount_inr`).
- **Date formats:** `18` records use ISO `YYYY-MM-DD`; `1` record (`S1081`, index `6`) uses `DD/MM/YYYY` (`29/10/2019`).
- **Filing-lag cadence:** Non-late initial `Accounts` filings occurred `210, 211, 212, 212, 213, 213, 213` days after March 31 (**median: 212 days**). `S1129` (`FY 2019-20`) took **287 days** (+75 days past median; 74 days after Oct 30). All 3 present `Annual return` filings followed initial `Accounts` by **29–30 days**.
- **Missing financial periods:**
  - `FY 2020-21`: Missing both `Accounts` and `Annual return`. **Important:** Two director events (`S1130`, `S1131`) occurred on `2020-12-02` within `FY 2020-21`; absence of financial filings does **not** imply the company was inactive.
  - Missing `Annual return` in `6` of `9` FYs: `2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, `2024-25`.
- **Chronology & ID ordering:** Numeric suffix order (`1001`–`1266`) tracks filing dates monotonically except at:
  1. `S1190` (`2019-06-30`) positioned between `S1171` (`2022-12-15`) and `S1204` (`2023-10-29`).
  2. `S1129` (`2021-01-12`) positioned just before `S1130`/`S1131` (`2020-12-02`, 41-day inversion — plausible drafting/approval lag vs board event filing).

---

## 3. Data Schema Design

All raw inputs remain **strictly immutable**. Normalization creates *derived* views that always carry back-references (`rawIndex`, `sourceFilingIds`). Unknown filing types and extra metadata keys are **preserved** via `.passthrough()` and a fallback `UnknownFiling` union branch.

### 3.1 Original Source & Discriminated Union Types (TypeScript)

```ts
export type MonetaryUnit = 'rupees' | 'lakhs' | 'crores';

export interface BaseRawFiling {
  id: string;
  form: string;
  filed: string; // Raw date string, e.g. "2019-10-29" or "29/10/2019"
  financial_year: string | null;
  [extraKey: string]: unknown; // Preserves unrecognized source metadata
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

// Fallback union branch preserving any unseen/future form type
export interface UnknownFiling extends BaseRawFiling {
  form: string; // Any value not matching the 8 known forms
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
```

### 3.2 Zod Validation Schema Strategy (`src/data/schemas.ts`)

- Validate top-level `RawDataset` with `z.object({ company: z.string().min(1), note: z.string().optional(), filings: z.array(z.unknown()) }).passthrough()`.
- Validate each filing **individually** (so one malformed record generates a structured `data_error` rather than crashing the entire dashboard!).
- Each known form uses `z.object({ ... }).passthrough()` with strict numeric finite checks (`Number.isFinite`), non-negative checks where appropriate (`capital_inr`, `shares`, `raised_inr`, `amount_inr`, `shareholders`), `unit: z.enum(['rupees', 'lakhs', 'crores'])`, and **allowing negative `profit`** (losses are valid business outcomes!).
- Any filing whose `form` is not one of the 8 known literals passes through the `UnknownFilingSchema` (requiring only `id`, `form`, `filed`, `financial_year`) and emits an `unknown_filing_type` warning while remaining fully visible in the explorer and timeline.

### 3.3 Normalized Internal Models

```ts
export type DateFormatDetected = 'iso' | 'dmy_slash' | 'invalid';
export type RecordResolutionStatus =
  | 'canonical'
  | 'duplicate_dropped'
  | 'superseded_revision'
  | 'conflict_unresolved'
  | 'invalid_schema'
  | 'unknown_form';

export interface NormalizedFiling {
  rawIndex: number; // 0..N-1 in original JSON array
  id: string;
  numericId: number | null; // Parsed from e.g. "S1081" -> 1081
  form: string;
  isKnownForm: boolean;
  raw: RawFilingRecord; // Frozen reference to unmodified record
  rawFiledDate: string;
  normalizedFiledDate: string | null; // YYYY-MM-DD
  dateFormat: DateFormatDetected;
  reportedFy: string | null;
  derivedFyFromFiledDate: string | null; // Indian FY (Apr 1 - Mar 31)
  effectiveFy: string | null; // reportedFy ?? derivedFyFromFiledDate
  resolutionStatus: RecordResolutionStatus;
  canonicalRepresentativeIndex: number | null; // Points to winning rawIndex for dupes/revisions
  extraFields: string[]; // Unrecognized keys preserved on this record
  normalizedFinancials: {
    reportedUnit: MonetaryUnit;
    revenueInr: number; // Exact integer INR (as-filed)
    profitInr: number;  // Exact integer INR (as-filed)
    reportedRevenue: number;
    reportedProfit: number;
    isRevised: boolean;
    note: string | null;
  } | null;
}

export type AnomalyCategory = 'data_error' | 'warning' | 'business_observation';
export type AnomalySeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface AnomalyRecord {
  id: string; // Deterministic hash/slug from rule + affected rawIndices
  ruleCode:
    | 'duplicate_exact_id'
    | 'duplicate_conflicting_id'
    | 'mixed_date_format'
    | 'invalid_date'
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
    | 'unknown_filing_type';
  category: AnomalyCategory;
  severity: AnomalySeverity;
  title: string;
  summary: string;
  detectionCondition: string;
  handlingStrategy: string;
  affectsCalculations: boolean;
  calculationImpact: string;
  sourceFilingIds: string[];
  rawIndices: number[];
  financialYears: string[];
  evidence: Record<string, string | number | boolean | null>;
  hypothesis?: {
    label: string;
    disclaimer: string;
    assumedUnit?: MonetaryUnit;
    revenueInr?: number;
    profitInr?: number;
  };
}

export interface FinancialYearResult {
  fy: string; // e.g. "2023-24"
  status: 'reported' | 'missing_accounts';
  isPartialOperatingYear: boolean;
  operatingDays: number | null; // e.g. 264 for FY 2016-17
  accounts: {
    canonicalFilingId: string;
    canonicalRawIndex: number;
    supersededFilingIds: string[];
    duplicateRawIndices: number[];
    reportedUnit: MonetaryUnit;
    revenueInr: number;
    profitInr: number;
    netMarginPct: number | null; // null if revenueInr === 0
    filingLagDaysFromFyEnd: number | null;
    revisionDelta: {
      previousFilingId: string;
      previousRawIndex: number;
      revenueDiffInr: number;
      revenueDiffPct: number | null;
      profitDiffInr: number;
      profitDiffPct: number | null;
      marginDiffPp: number | null;
    } | null;
  } | null;
  comparisons: {
    priorFyWithData: string | null;
    gapYears: number; // 1 = true YoY, 2 = 2-year bridge across missing FY
    isTrueYoY: boolean;
    yoyRevenuePct: number | null; // ONLY populated when gapYears === 1
    yoyProfitDiffInr: number | null;
    yoyProfitPct: number | null;
    multiYearRevenuePct: number | null; // Populated when gapYears > 1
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
  suspectedUnitHypothesis: {
    assumedUnit: MonetaryUnit;
    revenueInr: number;
    profitInr: number;
    netMarginPct: number | null;
    neighborGeometricMeanInr: number;
    ratioVsAsFiled: number;
    pctDiffFromGeomMean: number;
  } | null;
}

export interface TimelineEvent {
  id: string;
  date: string | null;
  rawDate: string;
  fy: string | null; // effectiveFy (explicitly flags derived vs reported)
  fySource: 'reported' | 'derived_from_filed_date' | 'unknown';
  type: 'incorporation' | 'accounts' | 'annual_return' | 'share_allotment' | 'loan' | 'director' | 'unknown';
  title: string;
  description: string;
  sourceFilingId: string;
  rawIndex: number;
  statusBadge: 'canonical' | 'revised' | 'superseded' | 'duplicate' | 'conflict' | 'warning' | 'unknown';
  anomalyIds: string[];
}
```

---

## 4. Anomaly-Handling Rules Register

Three explicit categories prevent alarm fatigue and distinguish factual data flaws from normal business events:
- **`data_error`**: Objective structural, logical, chronological, or schema defect in a filing.
- **`warning`**: Quality/completeness ambiguity, formatting inconsistency, revision, or statistically suspicious figure requiring verification.
- **`business_observation`**: Valid business outcome or pattern worth surfacing in the company story (not an error).

| # | Rule / Issue | Category & Severity | Detection Condition (Generic, No Hardcoded IDs) | Source Refs (`filings.json`) | Handling Strategy | User-Facing Explanation | Affects Calcs? |
|---|---|---|---|---|---|---|---|
| 1 | **Duplicate filing IDs + identical record** (`duplicate_exact_id`) | `data_error` / Medium | ≥2 records share `id` AND have identical `form`, normalized `filed`, `financial_year`, and payload fields. | `S1081` (`[6]`, `[7]`) | Retain ISO-formatted record (`[7]`) as canonical; mark `[6]` as `duplicate_dropped`. Keep both in raw explorer & JSON export. | "`S1081` appears twice with identical FY 2018-19 figures (`29/10/2019` vs `2019-10-29`). Counted once in totals; both raw rows preserved." | **Yes** (prevents double-counting filings; 19 raw vs 18 unique) |
| 2 | **Conflicting duplicate IDs** (`duplicate_conflicting_id`) | `data_error` / Critical | ≥2 records share `id` but differ in `form`, normalized `filed`, `financial_year`, or payload values. | *None in current dataset* (tested synthetically) | Never silently drop either. Flag as `conflict_unresolved`, retain both in explorer, warn on affected FY metrics. | "Two records share filing ID `{id}` with conflicting data. Manual verification required before trusting affected figures." | **Yes** (blocks silent overwrite) |
| 3 | **Inconsistent date format** (`mixed_date_format`) | `warning` / Low | Raw `filed` fails ISO `YYYY-MM-DD` regex but parses as valid `DD/MM/YYYY` calendar date. | `S1081` (`[6]`: `29/10/2019`) | Parse to ISO `2019-10-29` internally; preserve raw string for display/audit. | "Filing date uses `DD/MM/YYYY` instead of standard ISO `YYYY-MM-DD`. Interpreted unambiguously as 29 Oct 2019." | No (normalized cleanly) |
| 4 | **Invalid date** (`invalid_date`) | `data_error` / High | `filed` fails both ISO and `DD/MM/YYYY` or represents an impossible calendar date (e.g., `2020-02-30`). | *None in current dataset* (tested synthetically) | Keep `normalizedFiledDate: null`, place record in undated section, exclude from date-lag and chronology checks. | "Date `{raw}` cannot be parsed as a valid calendar date." | **Yes** (excluded from lag/chronology math) |
| 5 | **Mixed financial units** (`mixed_financial_units`) | `warning` / Medium | >1 distinct `unit` value appears across `Accounts` filings. | `S1014` (`rupees`), 8× `lakhs`, `S1204` (`crores`) | Convert internally to exact integer INR (`×1`, `×100,000`, `×10,000,000`). Display raw unit badge alongside normalized value. | "Accounts filings mix `rupees`, `lakhs`, and `crores`. All values normalized to exact INR for apples-to-apples comparison." | **Yes** (normalization required for valid charts/growth) |
| 6 | **Revised financial statements** (`revised_filing`) | `warning` / Info | ≥2 distinct `id`s exist for `form === 'Accounts'` in the same `financial_year`, where the later-filed record carries `note` matching `/revised/i` (case-insensitive). | `S1166` (`[12]`) → `S1171` (`[13]`, `FY 2021-22`) | Use `S1171` as canonical `FY 2021-22` metric. Mark `S1166` `superseded_revision`. Compute & show exact diff (`+₹10.00 L` rev, `−₹1.70 L` prof). | "FY 2021-22 accounts were revised 49 days later (`S1171`). Using revised figures; original `S1166` preserved for comparison." | **Yes** (canonical selection) |
| 7 | **Conflicting Accounts (no revision note)** (`conflicting_accounts_no_revision_note`) | `data_error` / High | ≥2 distinct `id`s for `Accounts` in same FY with different figures and no `Revised` note. | *None in current dataset* (tested synthetically) | Select latest-filed date provisionally only if unambiguous; flag as high-severity conflict requiring human check. | "Multiple differing Accounts filings exist for FY `{fy}` without a revision marker." | **Yes** (flags provisional selection) |
| 8 | **Suspected unit mislabeling** (`suspected_unit_mismatch`) | `warning` / Critical | Canonical `Accounts` revenue differs from geometric mean of nearest prior & next FYs by ~50×–200× (or ≥500×), while testing an alternate standard unit (`crores`/`lakhs`/`rupees`) brings revenue within `0.5×–2.0×` of geometric mean AND net margin stays within `5 pp` of neighbors' avg. | `S1239` (`[17]`, `FY 2023-24`) | **DO NOT mutate source figure.** Keep as-filed (`₹8.91 L`) as default canonical value. Compute optional *unverified hypothesis* (`crores` → `₹891.00 L`, `+5.19%` vs `₹847.05 L` geom. mean). Flag YoY distortions on `2023-24` and `2024-25`. | "Reported `₹8.91 L` (`lakhs`) is `95×` below neighbors' midpoint (`₹847.05 L`), yet its `8.64%` margin matches `8.46%` and `9.10%`. Could be a `crores` unit typo—**not confirmed or corrected**. Toggle preview to compare." | **No mutation** (default uses as-filed; adds caution + optional preview) |
| 9 | **Missing financial years (Accounts)** (`missing_accounts_fy`) | `warning` / High | Gap in continuous Indian FY sequence between earliest and latest reported FY. | `FY 2020-21` | Insert explicit `missing_accounts` slot. Never interpolate or claim inactivity. Suppress 1-year YoY on next FY (`FY 2021-22`); report 2-year delta & CAGR instead. | "No Accounts or Annual Return filing is present for FY 2020-21. This does **not** prove the company was inactive—two director filings occurred that year." | **Yes** (prevents false 1-year YoY bridge) |
| 10 | **Missing Annual Returns** (`missing_annual_return`) | `warning` / Low | FY inside span lacks an `Annual return` filing. | `FY 2018-19`, `2019-20`, `2020-21`, `2021-22`, `2023-24`, `2024-25` | Group into a single summary register entry listing all 6 missing FYs (reduces clutter) and mark shareholder count as unknown in gap years. | "6 of 9 FYs lack an Annual Return, creating visibility gaps in shareholder count between 2 (`FY 2017-18`) and 5 (`FY 2022-23`)." | No (affects shareholder continuity only) |
| 11 | **Chronological loan inconsistency** (`loan_chronological_conflict`) | `data_error` / Critical | Matched `Loan repaid` (`lender`, `amount_inr`) has normalized `filed` date strictly earlier than `Loan registered`. | `S1102` (`[8]`, `2020-01-20`) vs `S1190` (`[14]`, `2019-06-30`) | Mark loan status as `conflicting_dates` (neither "Closed" nor "Active"). Never overwrite `2019-06-30`. Mention ID position (`S1190` between Dec 2022 and Oct 2023) strictly as an unverified clue. | "Repayment date (`2019-06-30`) is **204 days before** registration (`2020-01-20`). Status unverified; filing ID position suggests a possible year typo, not confirmed." | **Yes** (blocks false loan-status conclusion) |
| 12 | **Unpaired loan event** (`loan_unpaired_event`) | `warning` / Medium | `Loan repaid` has no prior/matching `Loan registered` for same lender & amount (or partial amount mismatch). | *None in current dataset* (tested synthetically) | Display loan entry with status `unpaired_repayment` or `partially_matched`. | "Loan repayment has no matching registration record in the supplied filings." | No (governance status only) |
| 13 | **Filing-ID sequence inversion** (`filing_id_sequence_inversion`) | `warning` / Info–High | Numeric filing ID increases while normalized `filed` date decreases compared to preceding record(s) (severe if >180 days). | `S1190` (`[14]`, major) & `S1129` vs `S1130`/`S1131` (`41` days, minor) | Emit contextual evidence linking out-of-order IDs. Escalate when date gap is large (>180 days). | "`S1190` is dated before `S1102` despite a much later ID (`S1171`→`S1204`). `S1129` trails `S1130`/`S1131` by 41 days (plausible filing-delay variance)." | No (diagnostic clue only) |
| 14 | **Late Accounts filing vs cadence** (`late_filing_pattern`) | `warning` / Medium | Days from March 31 FY end to initial `Accounts` `filed` date exceeds company's median lag by >30 days (baseline computed dynamically; requires ≥3 filings). | `S1129` (`[9]`, `287` days vs `212`-day median = `+75` days) | Compute lag dynamically without hardcoding statutory deadlines (which may change by circular/extension). | "Filed 287 days after FY end — 75 days later than this company's typical 210–213 day cadence. Dataset does not specify whether an extension applied." | No (timing observation) |
| 15 | **Negative profit (Loss)** (`negative_profit`) | `business_observation` / Info | Canonical `profitInr < 0`. | `S1014` (`FY 2016-17`: `−₹3.10 L`), `S1129` (`FY 2019-20`: `−₹22.60 L`) | Retain as valid negative bar on chart with clear sign & tooltip. Contextualize partial year vs operating swing. | "Company reported a net loss in FY 2016-17 (partial initial year) and FY 2019-20 (swing from profit)." | No (valid financial fact) |
| 16 | **Profit-to-loss swing** (`profit_to_loss_swing`) | `business_observation` / Medium | Consecutive canonical FYs move from `profitInr > 0` to `profitInr < 0`. | `FY 2018-19 → FY 2019-20` (`+₹18.20 L → −₹22.60 L`, `−₹40.80 L`) | Highlight inflection point in timeline narrative and chart callout. | "Net profit swung from ₹18.20 L to −₹22.60 L (−₹40.80 L / −224.18%) even though revenue dipped only −7.64%." | No (valid financial insight) |
| 17 | **Unusual revenue change** (`unusual_revenue_change`) | `business_observation` / Medium | `|YoY revenue %| > 100%` or `< −50%` (excluding partial-year baseline once tagged). | `FY 2017-18` (`+423.91%*`), `FY 2018-19` (`+122.72%`), `FY 2023-24` (`−98.60%`⚠️), `FY 2024-25` (`+12,521.77%`⚠️) | Distinguish genuine expansion (`FY 2018-19`), partial-year distortion (`FY 2016-17 → 2017-18`), and unit-mismatch distortion (`FY 2023-24` / `2024-25`). | Contextual tooltip explaining *why* the percentage swing is extreme. | No (flags interpretation risk) |
| 18 | **Partial initial operating year** (`partial_initial_year`) | `business_observation` / Info | First FY's `Incorporation` date falls after April 1 of that FY. | `FY 2016-17` (`2016-07-11` → `2017-03-31` = `264` inclusive days) | Tag FY as partial year; footnote `FY 2017-18` YoY growth (`+423.91%`) and report 7-year full-FY CAGR alongside 8-year CAGR. | "FY 2016-17 reflects ~8.7 months (264 days) of operation after incorporation, inflating FY 2017-18 YoY % comparison." | No (adds comparison nuance) |
| 19 | **Invalid financial value** (`invalid_financial_value`) | `data_error` / Critical | `revenue` or `profit` is `NaN`, `Infinity`, non-numeric, or `revenue < 0`, or unrecognized `unit`. | *None in current dataset* (tested synthetically) | Reject record from numeric aggregations (`invalid_schema`), preserve raw JSON in explorer & error register. | "Financial value could not be parsed safely and was excluded from aggregates." | **Yes** (excluded from aggregates) |
| 20 | **Unknown filing type** (`unknown_filing_type`) | `warning` / Low | `form` is not one of the 8 known schema literals. | *None in current dataset* (tested synthetically) | Preserve intact via `UnknownFiling` schema, show in timeline (if valid date) and explorer, never discard. | "Unrecognized form type `{form}` preserved verbatim without specialized financial parsing." | No (preserved passively) |

---

## 5. Financial Methodology

All calculations live in pure, side-effect-free TypeScript modules using **deterministic integer INR** arithmetic:

1. **INR Normalization (`src/data/units.ts`)**
   - Conversion factors (exact integers):
     - `rupees`: `× 1`
     - `lakhs`: `× 100_000`
     - `crores`: `× 10_000_000`
   - To avoid IEEE-754 floating-point artifacts (e.g., `1.1 * 100_000`), convert decimal strings or round safely via `Math.round(value * factor)` after checking finite precision.
   - Display formatting layer converts `inr` to Indian numbering format (`en-IN`):
     - `₹ Lakhs`: `inr / 100_000` (default, 2 decimal places)
     - `₹ Crores`: `inr / 10_000_000` (2 decimal places)
     - `Exact ₹ INR`: integer with Indian grouping (`₹1,12,46,000` → `₹11,24,60,000`)

2. **Revenue & Profit Metrics**
   - Strictly sourced from the **canonical** `Accounts` filing per FY (`duplicate_dropped` and `superseded_revision` excluded from aggregates).
   - **Net Profit Margin (%)**:
     $$\text{Net Margin} = \frac{\text{profitInr}}{\text{revenueInr}} \times 100$$
     Returns `null` if `revenueInr === 0` (displayed as `N/A`, never `Infinity` or `NaN`).

3. **Year-over-Year (YoY) vs. Multi-Year Growth**
   - Let $Y_{\text{curr}}$ and $Y_{\text{prev}}$ be adjacent **available** FYs, and let `gapYears = startYear(curr) - startYear(prev)`.
   - **If `gapYears === 1` (true consecutive FY):**
     - Revenue YoY %: `((revCurr - revPrev) / Math.abs(revPrev)) * 100` (returns `null` if `revPrev === 0`).
     - Profit absolute diff: `profCurr - profPrev` (always meaningful, especially across sign flips!).
     - Profit YoY %: `((profCurr - profPrev) / Math.abs(profPrev)) * 100` — explicitly labeled as sign-change swing when crossing zero (e.g., `FY 2018-19 → FY 2019-20`: `+18.20 L → −22.60 L` = `−₹40.80 L` / `−224.18%`).
   - **If `gapYears > 1` (missing intermediate FY, e.g., `FY 2019-20 → FY 2021-22`):**
     - **Suppress 1-year YoY (`null`).**
     - Compute `multiYearRevenuePct`, `multiYearProfitDiffInr`, and annualized **CAGR**:
       $$\text{CAGR} = \left(\left(\frac{\text{revCurr}}{\text{revPrev}}\right)^{\frac{1}{\text{gapYears}}} - 1\right) \times 100$$
       (only defined when both `revPrev > 0` and `revCurr > 0`).

4. **Long-Horizon Reference Metrics (Verified on `filings.json`)**
   - `FY 2016-17 → FY 2024-25` (8-yr span, partial start year): `61.12×`, **67.21% CAGR**.
   - `FY 2017-18 → FY 2024-25` (7-yr span, full FY start): **42.04% CAGR**.
   - `FY 2022-23 → FY 2024-25` (2-yr clean bridge bypassing `S1239`): rev **`+76.27%`** (`+₹486.60 L`, **32.77% CAGR**), prof **`+89.44%`** (`+₹48.30 L`).

5. **Revised Filing Selection**
   - Group valid `Accounts` filings per FY (after exact-ID deduplication).
   - If exactly 1 filing → canonical.
   - If >1 filing → prefer filing with `note` containing `"revised"` (case-insensitive) and latest normalized `filed` date; if tied or no revision note exists, use latest date *only* while emitting `conflicting_accounts_no_revision_note`.
   - Compute revision delta: `revised - original` for revenue INR, profit INR, % changes, and margin percentage-point difference (`pp`).

6. **Comparison Restrictions**
   - Never compare across missing FYs as a 1-year YoY change.
   - Never hide or silently replace `S1239` (`FY 2023-24`); display caution badges on both `FY 2023-24` and `FY 2024-25` YoY percentages (since `FY 2024-25` divides by `S1239`).
   - Always footnote `FY 2016-17 → FY 2017-18` YoY as partial-year vs full-year.
   - Do **not** sum revenues across years as a substitute for cumulative audited turnover without explicitly noting missing `FY 2020-21` and `S1239` ambiguity (avoid presenting a misleading "9-year total revenue").

7. **Grounded Narrative Engine (`src/data/narratives.ts`)**
   - Template-driven, zero LLM API calls, strictly referencing computed metrics and source filing IDs.
   - Uses hedged factual phrasing for ambiguities (e.g., *"possible unit mismatch — not confirmed"*, *"no filing present — does not prove inactivity"*, *"implied average issue price of ₹300/share; nominal face value not disclosed"*).

---

## 6. System Architecture

Pure client-side unidirectional data flow: `filings.json` → pure TypeScript data engine (`src/data/`) → typed `CompanyAnalysis` view model → responsive React UI (`src/components/`).

```mermaid
flowchart TD
    Raw["Immutable filings.json (19 raw records)"] --> Ingest["Data Ingestion (rawText + frozen JSON copy)"]
    Raw -.-> Export["Raw JSON Export (byte-identical download)"]

    Ingest --> Validate["Validation (Zod schemas + UnknownFiling fallback)"]
    Validate --> Normalize["Normalization (dates.ts ISO/DMY + Indian FY + units.ts integer INR)"]
    Normalize --> Dedupe["Deduplication & Revision Chain (exact dupes, conflicts, S1166->S1171)"]

    Dedupe --> FinEngine["Financial Engine (metrics.ts: margins, YoY, 2-yr bridge, CAGR)"]
    Dedupe --> GovEngine["Governance & Loan Engine (directors, shareholders, equity, loans)"]
    Dedupe --> AnomalyEngine["Anomaly Engine (detectors.ts: errors, warnings, observations)"]
    FinEngine --> AnomalyEngine
    GovEngine --> AnomalyEngine

    FinEngine --> TimelineEngine["Timeline Engine (FY sequence + missing slots + events)"]
    GovEngine --> TimelineEngine
    AnomalyEngine --> TimelineEngine

    FinEngine --> StoryEngine["Story Engine (narratives.ts: grounded summaries)"]
    TimelineEngine --> StoryEngine
    AnomalyEngine --> StoryEngine

    StoryEngine --> ViewModel["CompanyAnalysis View Model"]
    ViewModel --> UI["React UI (Overview, Charts, Timeline, Issues, Governance, Explorer)"]
    UI --> Drawer["Provenance Source Drawer (rawIndex -> exact JSON)"]
```

### Module Responsibilities

| Module | Pure / UI | Responsibility |
|---|---|---|
| `src/data/schemas.ts` | Pure | Zod schemas, discriminated filing unions, `UnknownFiling` fallback, validation runner. |
| `src/data/dates.ts` | Pure | Strict `YYYY-MM-DD` & `DD/MM/YYYY` parsing, calendar validation, Indian FY derivation (`Apr 1–Mar 31`), day diffs, median helper. |
| `src/data/units.ts` | Pure | Exact integer INR conversion (`rupees`, `lakhs`, `crores`), `en-IN` formatting, unit-scaling hypothesis math. |
| `src/data/dedupe.ts` | Pure | Exact semantic duplicate detection, conflicting-ID flagging, `Accounts` revision resolution and diff calculation. |
| `src/data/metrics.ts` | Pure | Canonical FY financial table, net margin, YoY vs multi-year gap bridge, CAGR, board tenure, shareholder continuity, loan lifecycle matching. |
| `src/data/detectors.ts` | Pure | Generic rule engine emitting categorized `AnomalyRecord[]` across all 20 documented rules (zero hardcoded IDs). |
| `src/data/narratives.ts` | Pure | Grounded executive summary & year-by-year narrative builder citing exact numbers and filing IDs. |
| `src/data/pipeline.ts` | Pure | Orchestrator producing the complete immutable `CompanyAnalysis` object from raw JSON + `rawText`. |
| `src/components/*` | UI | Stateless/local-UI-state React components rendering the analysis, charts, toggles, filters, and provenance drawer. |

---

## 7. UI Planning & Responsive Layout Blueprint

### 7.1 Page Hierarchy

1. **Header & Company Identity (`Header.tsx`)**
   - Company name (`Tarangini Packaging Private Limited`), clear badge (`Fictional Sample Dataset`), filing count badge (`19 raw · 18 unique`), active FY span (`FY 2016-17 – FY 2024-25`), primary **Download Original JSON** button.
   - Zero fabricated metadata (no fake CIN, address, logo mark implying real registration, or industry tag).
2. **Executive Summary & Controls (`ExecutiveSummary.tsx`)**
   - Concise 60-second narrative card (3–4 grounded highlights + 1-line data-quality caution banner).
   - 4 KPI cards: Latest Revenue, Latest Net Profit, Latest Net Margin, Data Quality Summary (counts of `Errors`, `Warnings`, `Observations`).
   - Global view controls: **Display Unit** (`₹ Lakhs` [default] / `₹ Crores` / `Exact ₹ INR`) + **Chart Hypothesis Toggle** (*As-filed values* [default] vs *Overlay unverified `crores` hypothesis for `S1239`*).
3. **Financial Overview (`FinancialCharts.tsx`)**
   - **Primary Chart (Recharts ComposedChart / BarChart):** Revenue & Net Profit across `FY 2016-17` through `FY 2024-25` with explicit empty/hatched gap slot for **`FY 2020-21`**, negative bar styling below zero (`FY 2016-17`, `FY 2019-20`), marker dot on revised `FY 2021-22`, warning badge on `FY 2023-24`, and optional dashed/ghost preview bar when hypothesis toggle is ON. Optional **Scale toggle** (`Linear` / `Log` for revenue inspection).
   - **Secondary Chart:** Net Profit Margin (%) line chart clearly revealing how `FY 2023-24` (`8.64%`) aligns seamlessly with `8.46%` and `9.10%`!
   - **Compact Financial Table:** FY, Filing ID, Raw Unit, Revenue, Profit, Margin, YoY / Multi-year Change (with clickable source badges).
4. **Corporate Timeline (`CompanyTimeline.tsx`)**
   - Year-by-year expandable accordion/cards (`FY 2016-17` → `FY 2024-25`), including the explicit **`FY 2020-21 — Missing Accounts & Annual Return`** card showing the director change (`S1130`, `S1131`) that occurred inside that FY.
   - Quick filter chips: `All`, `Financials`, `Governance`, `Issues Only`.
   - Clicking any filing ID pill opens the **Provenance Source Drawer**.
5. **Data-Quality & Anomaly Center (`AnomalyCenter.tsx`)**
   - Segmented tabs/filter chips: `All`, `Data Errors`, `Warnings`, `Business Observations`.
   - Each card presents: Severity badge, Title, Affected Filing ID(s), **What we detected**, **How we handled it**, **Impact on calculations**, and expandable **Technical Evidence** (exact math / comparisons).
6. **Governance, Equity & Loans (`GovernancePanel.tsx`)**
   - Current known board (Meera Joshi, Farah Khan) & transition timeline (Arvind Rao exited `2020-12-02`, Farah Khan joined `2020-12-02`).
   - Shareholder continuity chart/strip (`2` in `2016-17` & `2017-18` → unknown `2018-19` to `2021-22` → `5` in `2022-23` → unknown `2023-24` to `2024-25`).
   - Capital events: Incorporation (`S1001`, `₹1.00 L` — type unspecified) & Share Allotment (`S1077`, `15,000` shares, `₹45.00 L`, implied `₹300/share`).
   - Loan lifecycle card: `Sample Bank` `₹1.20 Cr` marked **`Conflicting Dates — Unverified`** (`S1102` `2020-01-20` vs `S1190` `2019-06-30`, 204-day impossibility).
7. **Original Filing Explorer (`FilingsExplorer.tsx`)**
   - Table of **all 19 raw records** (plus search, form filter, FY filter, resolution-status filter).
   - Shows raw `idx`, `id`, `form`, raw `filed` vs normalized date, `financial_year`, raw summary, normalized INR summary, resolution badge (`Canonical`, `Duplicate`, `Superseded`, `Conflict`, etc.), and **View JSON** button.
   - Secondary **Download Original JSON** button mirrored here.
8. **Provenance Source Drawer (`SourceDrawer.tsx`)**
   - Slide-over drawer (bottom sheet on mobile) displaying the exact immutable JSON snippet for any clicked filing ID, its normalized interpretation, linked anomalies, and copy-JSON button.

### 7.2 Desktop vs. Mobile Layouts

| Aspect | Desktop (`≥ 1024px`) | Tablet (`768–1023px`) | Mobile (`375–767px`) |
|---|---|---|---|
| **Navigation** | Sticky top bar with compact section anchor tabs + JSON download button. | Sticky header + scrollable anchor strip. | Compact header (title + icon download button) + sticky horizontally scrollable pill nav. |
| **KPI Grid** | 4-column grid. | 2×2 grid. | Stacked 2-column compact cards (full-width caution banner). |
| **Charts** | Side-by-side (`8 col` Rev/Profit + `4 col` Margin) or stacked full-width with generous tooltip room. | Stacked full-width (`h-[320px]`). | Stacked full-width (`h-[260px]`), angled FY ticks (`23-24`), tap-friendly tooltip. |
| **Tables** | Full table with aligned tabular numerals (`font-variant-numeric: tabular-nums`). | Horizontal scroll wrapper inside card container. | Card-list fallback OR smooth horizontal scroll with sticky ID column (no body overflow). |
| **Provenance Drawer** | Right slide-over panel (`480px` wide). | Right slide-over (`420px`). | Bottom sheet (`85vh`) with close button and backdrop tap. |

---

## 8. Repository Planning

### 8.1 Proposed Folder Structure

```text
c:\Mugi\Projects\Filesure\
├── filings.json                     # Immutable original reference dataset (19 records)
├── reports/
│   ├── phase-01-planning.md         # This blueprint
│   ├── phase-02-data-engine.md
│   ├── phase-03-interface.md
│   ├── phase-04-testing.md
│   ├── phase-05-deployment.md
│   └── phase-06-submission.md
├── public/
│   └── filings.json                 # Byte-identical copy ONLY if needed for static download (or use ?raw import!)
├── src/
│   ├── data/
│   │   ├── raw.ts                   # Imports root filings.json?raw + parses & deep-freezes
│   │   ├── schemas.ts               # Zod schemas & TypeScript discriminated unions
│   │   ├── dates.ts                 # ISO/DMY parser, Indian FY helper, day diffs
│   │   ├── units.ts                 # Exact integer INR math & formatters
│   │   ├── dedupe.ts                # Duplicate & revision resolver
│   │   ├── metrics.ts               # Financial, governance, equity & loan engines
│   │   ├── detectors.ts             # Generic 20-rule anomaly engine
│   │   ├── narratives.ts            # Grounded summary & timeline copy generator
│   │   ├── pipeline.ts              # Top-level runAnalysis(rawInput) orchestrator
│   │   └── __tests__/
│   │       ├── dates.test.ts
│   │       ├── units.test.ts
│   │       ├── schemas.test.ts
│   │       ├── dedupe.test.ts
│   │       ├── detectors.test.ts
│   │       ├── metrics.test.ts
│   │       ├── pipeline.test.ts     # Full regression test on real 19-record filings.json
│   │       └── synthetic.test.ts    # Edge cases: unknown form, bad date, conflicting IDs, NaN, zero revenue
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── ExecutiveSummary.tsx
│   │   ├── FinancialCharts.tsx
│   │   ├── CompanyTimeline.tsx
│   │   ├── AnomalyCenter.tsx
│   │   ├── GovernancePanel.tsx
│   │   ├── FilingsExplorer.tsx
│   │   ├── SourceDrawer.tsx
│   │   └── ui/                      # Small reusable Badge, Card, Toggle, EmptyState helpers
│   ├── utils/
│   │   └── download.ts              # Blob download of exact unmodified filings.json text
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

> **Note on avoiding duplicate source files:** Importing root `filings.json?raw` directly via Vite eliminates maintaining two copies of `filings.json` and guarantees the downloadable JSON is byte-identical to the single source of truth!

### 8.2 Planned Dependencies

- **Runtime:** `react`, `react-dom`, `recharts`, `zod`, `lucide-react`
- **Dev / Build / Test:** `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite` (or PostCSS plugin depending on Tailwind v4 setup), `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` (Phase 4 UI tests), `@types/react`, `@types/react-dom`.

### 8.3 Testing Strategy

1. **Phase 2 (Data Engine Unit & Edge-Case Tests — Vitest):**
   - Exact date parsing (ISO, `DD/MM/YYYY`, leap-year/impossible dates, Indian FY boundary: `2019-03-31` → `2018-19` vs `2019-04-01` → `2019-20`).
   - Exact integer INR normalization (no floating-point drift on `6.38 crores`, `8.91 lakhs`, `1124.6 lakhs`, negative profit).
   - Full regression test against the real `filings.json` asserting: `19` raw, `18` unique, `S1081` dedupe, `S1171` revision diff, `FY 2020-21` gap, `S1190` −204-day conflict, `S1239` `suspected_unit_mismatch` without mutating as-filed value, `S1129` +75-day lag vs 212-day median, 6 missing annual returns, all CAGR/margin/YoY values.
   - Synthetic edge-case suite proving **no hardcoded IDs** and graceful handling of: unknown filing form + extra metadata, conflicting duplicate IDs, non-finite/negative revenue, zero revenue margin, unpaired loan repayment, multiple differing Accounts filings without revision note, and empty filings array.
2. **Phase 4 (UI, Responsive & Verification Testing):**
   - React Testing Library component checks (unit toggle, hypothesis toggle, anomaly filter, search in explorer, provenance drawer open/close, JSON download trigger).
   - Live browser viewport verification (desktop `1440×900`, laptop `1280×720`, tablet `768×1024`, mobile `375×812`) with zero console errors and zero overflow.
   - Typecheck (`tsc --noEmit`), production build (`vite build`), and preview sanity check.

---

## 9. Acceptance Criteria (Project-Wide)

- [ ] **AC-1:** All 19 original records of `Tarangini Packaging Private Limited` are preserved untouched and downloadable byte-identically as JSON.
- [ ] **AC-2:** Every financial figure is deterministically normalized using exact integer INR; switching display units yields consistent formatted values.
- [ ] **AC-3:** A first-time visitor understands the company's arc, scale, profitability, and headline data caveats within 60 seconds.
- [ ] **AC-4:** All 10 verified anomalies/observations in `filings.json` are detected generically (zero hardcoded IDs) and clearly categorized as `data_error`, `warning`, or `business_observation`.
- [ ] **AC-5:** `S1239` (`FY 2023-24`) is **not** silently modified; its as-filed value is default, and the hypothetical `crores` reading is clearly labeled as unverified.
- [ ] **AC-6:** `FY 2020-21` is shown as an explicit missing-filing gap without interpolation and without claiming the company ceased operations.
- [ ] **AC-7:** `S1190` / `S1102` loan conflict is labeled as unverified/conflicting without inventing a corrected repayment date.
- [ ] **AC-8:** Every chart figure, KPI, narrative claim, and anomaly links back to its exact source filing ID(s) and raw JSON record.
- [ ] **AC-9:** Unknown filing types and extra metadata fields pass validation without crashing and remain inspectable.
- [ ] **AC-10:** Fully responsive across desktop (1440px) and mobile (375px) with passing Vitest suite, zero TypeScript errors, clean production build, and live verified Vercel deployment.

---

## 10. Known Risks, Assumptions & Open Questions

### Risks
- **R-1 (Misinterpreting `S1239`):** Defaulting to as-filed (`₹8.91 L`) visually compresses `FY 2023-24`'s bar next to `₹1,124.60 L`. *Mitigation:* Explicit anomaly callout icon, linear/log scale toggle, margin line chart (which stays smooth at `8.46% → 8.64% → 9.10%`), and 1-click dashed hypothesis toggle.
- **R-2 (Recharts SVG responsiveness on small screens):** Wide labels or dual axes can clip at 375px. *Mitigation:* ResponsiveContainer + shortened FY tick labels (`'23-24`) + mobile legend placement + browser testing in Phase 4.
- **R-3 (False certainty on statutory deadlines or business causes):** Saying `S1129` was "legally overdue" could be inaccurate if COVID-era extensions applied. *Mitigation:* Frame strictly against the company's **own filing cadence** (`287` vs `212`-day median).
- **R-4 (Repository setup):** Git is not yet initialized in `c:\Mugi\Projects\Filesure`. *Mitigation:* Initialize Git + `.gitignore` before or during Phase 2/5 upon user preference.

### Explicit Assumptions (Verified Not to Fabricate Facts)
- **A-1:** Indian financial years run **April 1 – March 31** (standard under Companies Act, 2013; consistent with `S1014`–`S1266` filing in late October).
- **A-2:** `DD/MM/YYYY` format in `S1081` (`29/10/2019`) is unambiguous because `29 > 12`.
- **A-3:** `1 lakh = 100,000 INR`; `1 crore = 10,000,000 INR`.
- **A-4:** Missing `Accounts` or `Annual return` does **not** mean the company stopped operating.
- **A-5:** No fabricated CIN, registered address, business description, share nominal face value, or AGM dates.

---

## Mandatory Report Summary

### Files Created or Modified
- Updated: [phase-01-planning.md](file:///c:/Mugi/Projects/Filesure/reports/phase-01-planning.md) (expanded to full Phase 01 blueprint).
- Modified: None. [filings.json](file:///c:/Mugi/Projects/Filesure/filings.json) remains completely untouched. No application code created.

### Tests and Verification Results
- Executed read-only Node.js audit scripts against `filings.json` confirming:
  - Top-level keys: `['note', 'company', 'filings']`.
  - Exact count: `19` raw records, `18` unique IDs, `8` form types, exact field types and nullability across every form.
  - `Accounts` unit distribution verified: `1` `rupees`, `8` `lakhs` (including both `S1081` entries and `S1166`/`S1171`), `1` `crores` (`10` total `Accounts` records).
  - Exact day intervals, margins, YoY/2-year deltas, CAGRs, revision diffs, and neighbor geometric mean (`₹847.05 L`).
- Application unit tests: Not applicable (scheduled for Phase 02).

### Problems Identified
- Corrected a prose count typo from the initial draft where "7 filings in lakhs" omitted counting both duplicate `S1081` rows separately (raw count is `8` `lakhs` records out of `10` `Accounts` records; unique `Accounts` IDs in `lakhs` is `7`).
- Workspace lacks `.git` repository initialization (flagged for Phase 02 or Phase 05).
- Six ambiguous source facts (`S1239` unit, `S1190` date, `S1001` capital class, `S1077` face value/premium split, `FY 2018-19–2021-22` shareholder transition year, `S1129` extension status) documented explicitly rather than guessed.

### Problems Resolved
- Finalized complete TypeScript/Zod schemas with `UnknownFiling` preservation.
- Finalized 20-rule generic anomaly register separating `data_error`, `warning`, and `business_observation`.
- Verified deterministic financial methodology, integer INR normalization, and 60-second UX flow.

### Remaining Limitations
- No application files, `package.json`, tests, Git repo, or Vercel deployment exist yet (intentionally deferred per Phase 01 constraints).

### Evidence
- Source dataset: [filings.json](file:///c:/Mugi/Projects/Filesure/filings.json) (3,164 bytes, 167 lines, unmodified).
- Environment: `node v24.12.0`, `npm 11.6.2`, `git 2.52.0.windows.1`, `fatal: not a git repository`.
- Node.js schema/field inspection script output confirming exact keys and types per form.

### Completion Status

**COMPLETE — Phase 01 (Requirements, Data Modelling and Architecture).** No application code has been written. Waiting for your explicit instruction to proceed to **Phase 02: Build Data Engine**.
