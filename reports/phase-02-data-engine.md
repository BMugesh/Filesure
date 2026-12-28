# Phase 02 — Data Ingestion and Intelligence Engine

## Objective

Implement the complete, pure-TypeScript, deterministic data ingestion, validation, normalization, deduplication, financial calculation, anomaly detection, timeline, and grounded narrative engine for **Tarangini Packaging Private Limited** following [phase-01-planning.md](file:///c:/Mugi/Projects/Filesure/reports/phase-01-planning.md) — **without modifying `filings.json` and without building any UI**.

## Work Completed

1. **Project & Test Toolchain Setup**
   - Initialized `package.json`, `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`), `vite.config.ts`, `vitest.config.ts`, and `.gitignore`.
   - Installed lean Phase 02 dependencies: `zod`, `typescript`, `vite`, `vitest`, `@types/node` (55 packages added; zero UI dependencies installed prematurely).
2. **Implemented Modular Data Engine (`src/data/`)**
   - [types.ts](file:///c:/Mugi/Projects/Filesure/src/data/types.ts) — Complete TypeScript domain models, discriminated unions (`KnownFiling | UnknownFiling`), `NormalizedFiling`, `AnomalyRecord` (with `id`, `severity`, `category`, `explanation`, `affectedFilingIds`, `detectionReason`, `handlingDecision`, `affectsCalculations`, `calculationImpact`, `verificationStatus`), `FinancialYearResult`, `GovernanceSummary`, `TimelineEvent`, and `CompanyAnalysis`.
   - [schemas.ts](file:///c:/Mugi/Projects/Filesure/src/data/schemas.ts) — Zod validation schemas for dataset envelope and all 8 known filing forms, `.passthrough()` unknown-field preservation, `UnknownFilingSchema` fallback, per-record recoverable validator, and `deepFreeze()`.
   - [dates.ts](file:///c:/Mugi/Projects/Filesure/src/data/dates.ts) — Strict ISO `YYYY-MM-DD` and `DD/MM/YYYY` parsing, calendar validation (leap years / impossible dates), Indian FY (`Apr 1–Mar 31`) derivation, day diffs, continuous FY range builder, numeric ID parser, and median helper.
   - [units.ts](file:///c:/Mugi/Projects/Filesure/src/data/units.ts) — Exact string-scaled integer INR conversion (`rupees` ×1, `lakhs` ×100,000, `crores` ×10,000,000) eliminating IEEE-754 drift, plus `en-IN` currency and signed percentage formatters.
   - [raw.ts](file:///c:/Mugi/Projects/Filesure/src/data/raw.ts) — Single-source-of-truth Vite `?raw` import of root `filings.json` so Phase 03 JSON download is byte-identical.
   - [dedupe.ts](file:///c:/Mugi/Projects/Filesure/src/data/dedupe.ts) — Exact semantic duplicate vs conflicting ID detector (`S1081` normalized & deduplicated keeping ISO row `[7]` while preserving `[6]`), and `Accounts` revision chain resolver (`S1166` → `S1171` using explicit `"Revised"` evidence; differing filings without revision evidence are marked `conflict_unresolved` and **excluded** from canonical metrics).
   - [metrics.ts](file:///c:/Mugi/Projects/Filesure/src/data/metrics.ts) — Canonical FY financial table, `missing_accounts` & `conflict_excluded` statuses, partial-year operating days, filing-lag baseline from initial filings, generic `suspectedUnitHypothesis` calculator (no hardcoded IDs), strict 1-year YoY vs multi-year bridge & CAGR, long-horizon metrics, board tenure derivation, share allotments, and loan lifecycle matching.
   - [detectors.ts](file:///c:/Mugi/Projects/Filesure/src/data/detectors.ts) — Generic rule engine emitting categorized `AnomalyRecord[]` across all Phase 01 & 02 rules (`data_error`, `warning`, `business_observation`), sorted deterministically by severity and ID, linked back to `FinancialYearResult.anomalyIds`.
   - [narratives.ts](file:///c:/Mugi/Projects/Filesure/src/data/narratives.ts) — Deterministic, grounded `executiveNarrative` and `yearNarratives[]` citing exact numbers and source filing IDs.
   - [pipeline.ts](file:///c:/Mugi/Projects/Filesure/src/data/pipeline.ts) — Pure orchestrator (`analyzeFilingsJson` / `analyzeParsedDataset`) handling malformed JSON, invalid envelope metadata, empty datasets, recoverable per-record failures, deep-freeze immutability, and chronological timeline construction without mutating source order.
   - [index.ts](file:///c:/Mugi/Projects/Filesure/src/data/index.ts) — Barrel exports.
3. **Automated Vitest Suite (`src/data/__tests__/`)**
   - Written across 5 test files (`29` test cases total) covering dates, units, schemas, full `filings.json` regression, synthetic edge cases, and renamed-ID non-hardcoding proofs.

## Data Flow

```text
filings.json (SHA-256 immutable)
  -> analyzeFilingsJson / analyzeParsedDataset (deep-clone + deepFreeze)
  -> DatasetEnvelopeSchema validation (empty / malformed / invalid metadata safe exits)
  -> Per-record Zod validation (KnownFiling | UnknownFiling; isolates invalid records)
  -> dates.ts + units.ts normalization (ISO dates, Indian FY, exact integer INR)
  -> dedupe.ts (exact dupes, conflicting IDs, revision-evidenced Accounts selection)
  -> metrics.ts (FY table, margins, YoY vs multi-year bridge, hypotheses, governance, loans)
  -> detectors.ts (categorized AnomalyRecord[] + FY linkage)
  -> buildTimeline() (sorted by normalized date; raw ordering untouched)
  -> narratives.ts (grounded executive + year-by-year copy)
  -> CompanyAnalysis
```

## Technical & Deduplication Decisions

1. **Non-circular filing-lag baseline:** `initialAccountsByFy` selects the earliest non-duplicate, non-invalid filing per FY (`S1166`, not revised `S1171`, for `FY 2021-22`). Computing median across **all 8 initial filings** (`[210, 211, 212, 212, 213, 213, 213, 287]`) yields **`212.5` days** (`S1129` = **`+74.5` days** past median), avoiding pre-excluding the outlier.
2. **Strict deduplication (`S1081`):** Both raw rows (`[6]` `29/10/2019` and `[7]` `2019-10-29`) normalize to `2019-10-29` and produce identical semantic signatures. Row `[7]` (ISO format) is selected as `canonical`; row `[6]` is marked `duplicate_dropped` with `canonicalRepresentativeIndex: 7`. Both remain in `normalizedFilings[]` and `timeline[]`.
3. **Revision-evidenced selection (`FY 2021-22`):** `S1171` carries `note: "Revised"` (49 days after `S1166`). `S1171` is selected as `canonical` (`₹412.90 L` / `₹29.80 L`), and `S1166` (`₹402.90 L` / `₹31.50 L`) is preserved as `superseded_revision` with exact `RevisionDelta`: revenue **`+₹10.00 L` (`+2.48%`)**, profit **`−₹1.70 L` (`−5.40%`)**, margin **`−0.60 pp`**.
4. **No blind "latest wins" rule:** Differing `Accounts` filings for the same FY *without* unambiguous `"Revised"` evidence (or tied revision dates) are both marked `conflict_unresolved` and excluded from canonical calculations (`status: 'conflict_excluded'`). Verified in `synthetic.test.ts`.
5. **No silent corrections:** `S1239` remains as-filed (`unit: 'lakhs'`, `revenueInr: 891000`, `profitInr: 77000`). Its `suspectedUnitHypothesis` (`crores` → `89,100,000` / `7,700,000`, `+5.19%` vs neighbor geometric mean) is stored separately and clearly labeled unverified.
6. **Exact integer INR arithmetic:** Decimal string scaling in `units.ts` converts `6.38 crores` → `63800000` and `1.15 lakhs` → `115000` cleanly without IEEE-754 precision artifacts.

## Normalized Financial Records (Actual Engine Output)

| FY | Status | Filing ID | Raw Unit | Revenue (INR) | Profit (INR) | Net Margin | YoY Rev % | Multi-Yr Rev % | Note / Hypothesis |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| 2016-17 | `reported` | `S1014` | `rupees` | `1,840,000` | `-310,000` | `-16.85%` | `null` | `null` | Partial year (264 days) |
| 2017-18 | `reported` | `S1042` | `lakhs` | `9,640,000` | `410,000` | `4.25%` | `+423.91%` | `null` | Base FY was partial |
| 2018-19 | `reported` | `S1081` | `lakhs` | `21,470,000` | `1,820,000` | `8.48%` | `+122.72%` | `null` | Deduplicated (`[6]` dropped, `[7]` kept) |
| 2019-20 | `reported` | `S1129` | `lakhs` | `19,830,000` | `-2,260,000` | `-11.40%` | `-7.64%` | `null` | Loss swing; +74.5d vs 212.5d median |
| 2020-21 | `missing_accounts` | — | — | `null` | `null` | `null` | `null` | `null` | Explicit gap; `S1130`/`S1131` occurred inside FY |
| 2021-22 | `reported` | `S1171` | `lakhs` | `41,290,000` | `2,980,000` | `7.22%` | `null` | `+108.22%` | Revised from `S1166`; 2-yr bridge (1-yr YoY suppressed) |
| 2022-23 | `reported` | `S1204` | `crores` | `63,800,000` | `5,400,000` | `8.46%` | `+54.52%` | `null` | Unit normalized from crores |
| 2023-24 | `reported` | `S1239` | `lakhs` | `891,000` | `77,000` | `8.64%` | `-98.60%` | `null` | **Unverified hypothesis:** `crores` → `89,100,000` |
| 2024-25 | `reported` | `S1266` | `lakhs` | `112,460,000` | `10,230,000` | `9.10%` | `+12,521.77%` | `null` | 2-yr clean bridge vs `2022-23`: `+76.27%` (`32.77%` CAGR) |

Long-horizon metrics (actual output):
- `startToLatest` (`2016-17 → 2024-25`, 8 yrs, partial start): `61.12×`, `67.21%` CAGR.
- `firstFullYearToLatest` (`2017-18 → 2024-25`, 7 yrs): `11.67×`, `42.04%` CAGR.
- `latestCleanTwoYearBridge` (`2022-23 → 2024-25`, 2 yrs): rev `+₹48,660,000` (`+76.27%`, `32.77%` CAGR), profit `+₹4,830,000` (`+89.44%`).

Dataset summary counts (actual output):
- `rawRecords: 19`, `uniqueFilingIds: 18`, `validRecords: 19`, `invalidRecords: 0`, `unknownFormRecords: 0`
- `duplicateRecordsDropped: 1`, `supersededRevisions: 1`, `unresolvedConflicts: 0`
- `financialYearsInSpan: 9`, `reportedAccountsYears: 8`, `missingAccountsYears: 1`, `presentAnnualReturns: 3`, `missingAnnualReturns: 6`
- `dataErrors: 2`, `warnings: 9`, `businessObservations: 8` (**19 total findings**)

## Detected Anomaly IDs (Actual Engine Output)

| Severity | Category | Anomaly ID | Affects Calcs | Verification Status | Filing IDs |
|---|---|---|---|---|---|
| `critical` | `data_error` | `anom-loan_chronological_conflict-S1102-S1190` | `true` | `unverified_requires_review` | `S1102`, `S1190` |
| `critical` | `warning` | `anom-suspected_unit_mismatch-S1239` | `false` | `unverified_requires_review` | `S1239` |
| `high` | `warning` | `anom-filing_id_sequence_inversion-S1171-S1190` | `false` | `unverified_requires_review` | `S1171`, `S1190` |
| `high` | `warning` | `anom-missing_accounts_fy-2020-21` | `true` | `verified_from_source` | `S1130`, `S1131` |
| `high` | `business_observation` | `anom-unusual_revenue_change-2023-24` | `false` | `unverified_requires_review` | `S1204`, `S1239` |
| `high` | `business_observation` | `anom-unusual_revenue_change-2024-25` | `false` | `unverified_requires_review` | `S1239`, `S1266` |
| `medium` | `data_error` | `anom-duplicate_exact_id-S1081` | `true` | `normalized_deterministically` | `S1081` |
| `medium` | `warning` | `anom-late_filing_pattern-S1129` | `false` | `observation` | `S1129` |
| `medium` | `warning` | `anom-mixed_financial_units-accounts` | `true` | `normalized_deterministically` | `S1014`, `S1042`, `S1081`, `S1129`, `S1166`, `S1171`, `S1204`, `S1239`, `S1266` |
| `medium` | `business_observation` | `anom-negative_profit-2019-20-S1129` | `false` | `verified_from_source` | `S1129` |
| `medium` | `business_observation` | `anom-profit_to_loss_swing-2019-20` | `false` | `observation` | `S1081`, `S1129` |
| `low` | `warning` | `anom-missing_annual_return-grouped` | `false` | `verified_from_source` | *(none)* |
| `low` | `warning` | `anom-mixed_date_format-S1081-idx6` | `false` | `normalized_deterministically` | `S1081` |
| `low` | `business_observation` | `anom-unusual_revenue_change-2017-18` | `false` | `observation` | `S1014`, `S1042` |
| `low` | `business_observation` | `anom-unusual_revenue_change-2018-19` | `false` | `observation` | `S1042`, `S1081` |
| `info` | `warning` | `anom-filing_id_sequence_inversion-S1129-S1130` | `false` | `observation` | `S1129`, `S1130` |
| `info` | `business_observation` | `anom-negative_profit-2016-17-S1014` | `false` | `verified_from_source` | `S1014` |
| `info` | `business_observation` | `anom-partial_initial_year-2016-17` | `false` | `observation` | `S1014` |
| `info` | `warning` | `anom-revised_filing-2021-22-S1166-S1171` | `true` | `verified_from_source` | `S1166`, `S1171` |

## Files Created or Modified

- Created:
  - `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `.gitignore`
  - `src/data/types.ts`, `src/data/schemas.ts`, `src/data/dates.ts`, `src/data/units.ts`, `src/data/raw.ts`
  - `src/data/dedupe.ts`, `src/data/metrics.ts`, `src/data/detectors.ts`, `src/data/narratives.ts`, `src/data/pipeline.ts`, `src/data/index.ts`
  - `src/data/__tests__/dates.test.ts`, `src/data/__tests__/units.test.ts`, `src/data/__tests__/schemas.test.ts`, `src/data/__tests__/pipeline.test.ts`, `src/data/__tests__/synthetic.test.ts`
  - `reports/phase-02-data-engine.md` (this report)
- Modified: None. `filings.json` untouched (verified SHA-256).

## Tests and Verification Results

1. **TypeScript check (`npm run typecheck`):**
   - `tsc --noEmit` → **exit code 0**, zero errors.
2. **Vitest run (`npm test`):**
   - `src/data/__tests__/dates.test.ts` — **6 passed** (12ms)
   - `src/data/__tests__/units.test.ts` — **4 passed** (46ms)
   - `src/data/__tests__/schemas.test.ts` — **4 passed** (12ms)
   - `src/data/__tests__/synthetic.test.ts` — **7 passed** (84ms)
   - `src/data/__tests__/pipeline.test.ts` — **8 passed** (29ms)
   - **Total: 5/5 test files passed, 29/29 tests passed** (duration `1.33s`).
3. **Source integrity verification:**
   - Pre-phase SHA-256 of `filings.json`: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`
   - Post-phase SHA-256 of `filings.json`: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C` (identical).

## Problems Identified

1. **First Vitest run (`pipeline.test.ts`):** `medianDaysAfterFyEnd` returned `212.5` instead of `212` because `metrics.ts` includes all 8 initial Accounts filings (`[210, 211, 212, 212, 213, 213, 213, 287]`) instead of pre-excluding `S1129` (which Phase 01 had computed manually).
2. **TypeScript reference caught during authoring:** `narratives.ts` briefly referenced a nonexistent `fullYearCagr` property instead of `firstFullYearToLatest?.revenueCagrPct`.
3. **Environment note:** First `npm install` background task hung silently past 60s; cancelling and re-running with `--no-audit --no-fund --loglevel=warn` completed cleanly (`added 55 packages in 1m`).

## Problems Resolved

- Fixed `narratives.ts` property reference prior to typecheck.
- Accepted the statistically cleaner non-circular 8-filing median (`212.5` days; `S1129` = `+74.5` days past median) and updated the assertion in `pipeline.test.ts`.
- All 29/29 tests and `tsc --noEmit` now pass cleanly.

## Remaining Limitations

- No React UI, charts, styling, or browser rendering exists yet (scheduled for Phase 03).
- `git init` has not been run yet (deferred until requested or Phase 05).
- `suspectedUnitHypothesis` currently compares adjacent reported FYs when both exist (an anomaly on the very first or very last FY would require a 1-sided neighbor heuristic — acceptable for now, noted for awareness).
- `src/data/raw.ts` uses Vite's `?raw` import, which is exercised in Phase 03 when building the browser bundle (Node tests read `filings.json` via `fs`).

## Evidence

- Source SHA-256 confirmed via PowerShell `Get-FileHash` and Node `crypto.createHash('sha256')`.
- Actual Vitest output: `Test Files  5 passed (5) | Tests  29 passed (29) | Duration  1.33s`.
- Engine output dump produced via Vite `ssrLoadModule('/src/data/pipeline.ts')` against real `filings.json`.

## Completion Status

**COMPLETE — Phase 02 (Data Ingestion and Intelligence Engine).** No UI code has been written and `filings.json` is unmodified. Waiting for explicit approval to proceed to **Phase 03: Build Interface**.
