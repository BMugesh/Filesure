# FileSure — Tarangini Packaging Company Story

A responsive, deterministic React + TypeScript web application that transforms fictional Indian company MCA-style filings (`filings.json` for **Tarangini Packaging Private Limited**) into a clear, source-traceable company story — built for Chartered Accountants, corporate lawyers, and business owners.

## Live Application

https://filesure-silk.vercel.app/

The application is publicly accessible and deployed using Vercel.

> **GitHub Repository:** https://github.com/BMugesh/Filesure

> **Disclaimer:** The supplied dataset states: *"This company and every figure are made up."* No real company data, CIN, address, sector, or external MCA API is used.

---

## Features

- **60-Second Executive Overview:** Headline revenue/profit trajectory, latest net margin, data-quality status strip, grounded evidence bullets with clickable source filing citations, and unit switching (`₹ Lakhs`, `₹ Crores`, `Exact ₹`).
- **Interactive Financial Visualizations (Recharts):**
  - Revenue Trend bar chart with `Linear` / `Log` axis toggle, flagged anomaly coloring, and optional dashed **unverified `crores` hypothesis preview** for `FY 2023-24`.
  - Net Profit & Loss bar chart showing losses below zero.
  - Net Profit Margin (%) line chart breaking cleanly across missing `FY 2020-21` (`connectNulls={false}`).
  - Explicit hatched **Missing** indicators — absent periods are never plotted as zero.
- **Dual-Mode Corporate Timeline:** Explore `FY 2016-17` through `FY 2024-25` year by year (including the explicit `FY 2020-21` gap card noting `S1130`/`S1131`) or browse all 19 filings chronologically by normalized filing date.
- **Data Quality & Anomaly Register:** Generic rule-based detectors (zero hardcoded filing IDs) clearly separating **`Data Errors`**, **`Warnings`**, and **`Business Observations`**, with detection reason, handling decision, calculation impact, and verification status.
- **Governance, Equity & Debt:** Derived board composition, chronological director changes, incorporation capital (explicitly noting unspecified authorized/paid-up class), share allotment (`S1077`, implied `₹300/share`), shareholder continuity grid, and Sample Bank loan conflict (`S1102` vs `S1190`).
- **Original Filings Explorer & Byte-Identical JSON Export:** Searchable, filterable, expandable table preserving all **19 original source records** (including duplicate `S1081` and superseded `S1166`), slide-over/bottom-sheet JSON provenance drawer, and one-click download of unmodified `filings.json`.
- **Custom JSON Upload & Edge-Case Tester:** Upload a `.json` file (max 5 MB) or paste raw JSON to test empty, malformed, wrong-schema, or large datasets directly in the browser — with one-click reset back to the original Tarangini sample.

## Technology Stack

- **UI & Build:** React 19, TypeScript (`strict: true`), Vite 6, Tailwind CSS v4
- **Data & Validation:** Zod, deterministic pure-TypeScript pipeline, exact integer INR arithmetic
- **Visualizations & Icons:** Recharts, Lucide React
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`, jsdom
- **Deployment Target:** GitHub + Vercel (`vercel.json` preconfigured; zero backend, DB, auth, or paid APIs)

## Architecture

```text
filings.json (immutable single source of truth, imported via ?raw)
  └── src/data/
      ├── types.ts        # Discriminated unions & internal view models
      ├── schemas.ts      # Zod validation + UnknownFiling .passthrough() fallback
      ├── dates.ts        # Strict ISO & DD/MM/YYYY parsing, Indian FY helpers
      ├── units.ts        # String-scaled exact integer INR math & en-IN formatting
      ├── dedupe.ts       # Exact dupes, conflict isolation, revision-evidenced selection
      ├── metrics.ts      # FY table, YoY vs multi-year bridges, CAGR, governance, loans
      ├── detectors.ts    # Generic anomaly engine (errors, warnings, observations)
      ├── narratives.ts   # Grounded, template-driven executive & FY summaries
      └── pipeline.ts     # Pure orchestrator -> CompanyAnalysis view model
  └── src/components/     # Stateless/local-UI presentation layer (no duplicated math)
```

## Data-Quality Methodology (Key Findings on `filings.json`)

| Issue | Source | Handling |
|---|---|---|
| Exact duplicate + mixed date format | `S1081` (`29/10/2019` vs `2019-10-29`) | Deduplicated keeping ISO row `[7]`; both raw records preserved. |
| Mixed monetary units | `rupees`, `lakhs`, `crores` | Normalized internally to exact integer INR; raw units preserved. |
| Revised financial statement | `S1166` → `S1171` (`FY 2021-22`, `"Revised"`) | `S1171` selected as primary; `S1166` retained as superseded history with exact diff. |
| Suspected unit mismatch | `S1239` (`FY 2023-24`, `8.91 lakhs`) | **Not silently mutated.** Shown as-filed by default with optional unverified `crores` preview. |
| Loan chronological contradiction | `S1102` (`2020-01-20`) vs `S1190` (`2019-06-30`) | Marked `conflicting_dates` (`−204` days); no corrected year invented. |
| Missing financial year | `FY 2020-21` | Rendered as explicit gap; 1-year YoY suppressed on `FY 2021-22` (2-yr bridge shown). Does not imply inactivity (`S1130`/`S1131` occurred inside FY). |
| Late filing vs company cadence | `S1129` (`FY 2019-20`) | `287` days vs `212.5`-day median across 8 initial Accounts filings (`+74.5` days). |
| Missing Annual Returns | 6 of 9 FYs | Grouped into one warning; shareholder gaps shown as `—`. |

## Local Setup

```bash
npm install
npm run dev
```

## Testing & Verification

```bash
npm run typecheck   # TypeScript strict check
npm test            # Vitest unit, edge-case & React Testing Library suites (43 tests)
npm run build       # Production build (dist/)
npm run preview     # Serve production bundle locally
```

## Project Documentation

Phase reports are maintained under [`reports/`](reports/):
- [Phase 01 — Requirements, Data Modelling and Architecture](reports/phase-01-planning.md)
- [Phase 02 — Data Ingestion and Intelligence Engine](reports/phase-02-data-engine.md)
- [Phase 03 — FileSure Company Story Interface](reports/phase-03-interface.md)
- [Phase 04 — Quality Assurance and Product Polish](reports/phase-04-testing.md)
- [Phase 05 — GitHub and Vercel Deployment](reports/phase-05-deployment.md)
- [Phase 06 — Final Submission and Interview Readiness](reports/phase-06-submission.md)

## Known Limitations

- Prototype operates exclusively on client-side JSON without backend storage, live MCA integration, or authentication.
- `filings.json` omits CIN, registered office address, industry/NIC code, AGM dates, share face value, and authorized vs. paid-up capital classification — intentionally left absent rather than fabricated.
- Physical iOS/Android device verification and automated Lighthouse/axe scoring have not yet been executed.
