# Phase 04 — Quality Assurance and Product Polish

## Objective

Critically challenge the entire **FileSure — Tarangini Packaging Private Limited** prototype across financial accuracy (independently recalculated from `filings.json`), edge-case resilience, UI state coverage, 4-viewport responsive behavior (`360×800`, `390×844`, `768×1024`, `1440×900`), accessibility, build performance, and console cleanliness — fixing all reproducible high-priority defects without weakening validation or hiding issues.

## Test Strategy

1. **Independent Financial Audit:** Stand-alone Node.js script reading raw `filings.json` (zero imports from `src/data/`) to recalculate every INR amount, margin, YoY, 2-year bridge, CAGR, revision diff, and loan day delta.
2. **Automated Unit, Edge-Case & UI Suites (Vitest + React Testing Library + jsdom):**
   - Existing 5 pure-engine suites (`dates`, `units`, `schemas`, `pipeline`, `synthetic`).
   - New `src/data/__tests__/qa-edge-cases.test.ts` (6 stress tests covering empty/whitespace JSON, missing metadata, null fields, invalid dates, long company name, extreme magnitudes, revision date tie, 60-record/15-FY history).
   - New `src/components/__tests__/App.test.tsx` (6 jsdom UI tests covering loading, empty, malformed JSON, zero-anomaly clean dataset, unit syncing, hypothesis preview, anomaly tabs, provenance drawer + `Escape`, search, and JSON download trigger).
3. **Production Build & Bundle Inspection:** `tsc --noEmit` + `vite build` with Rollup `manualChunks` optimization.
4. **Live Multi-Viewport Browser QA (`http://localhost:4173`):** Exercised at `360×800`, `390×844`, `768×1024`, and `1440×900` via the browser verification subagent.

## Independent Financial Verification (Raw `filings.json` vs Engine)

Source SHA-256 confirmed unmodified: `BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`.

| Check | Independent Raw Recalculation | Engine Output | Status |
|---|---|---|---|
| `S1014` (`FY 2016-17`, `rupees`) | `1,840,000` rev / `-310,000` prof / `-16.8478%` margin | `1,840,000` / `-310,000` / `-16.85%` | **PASS** |
| `S1042` (`FY 2017-18`, `lakhs`) | `9,640,000` rev / `410,000` prof / `4.2531%` margin / `+423.9130%` YoY | Matches to 2 dp | **PASS** |
| `S1081` (`FY 2018-19`, duplicate `[6]`/`[7]`) | `21,470,000` rev / `1,820,000` prof / `8.4769%` margin / `+122.7178%` YoY | Deduplicated once (`[7]` kept, `[6]` preserved) | **PASS** |
| `S1129` (`FY 2019-20`, `lakhs`) | `19,830,000` rev / `-2,260,000` prof / `-11.3969%` margin / `-7.6386%` rev YoY / `-224.1758%` prof swing | Matches to 2 dp | **PASS** |
| `FY 2020-21` missing | No Accounts or Annual Return (`S1130`/`S1131` inside FY) | `missing_accounts`, `null` (never zero) | **PASS** |
| `S1166` vs `S1171` (`FY 2021-22`, Revised) | `S1171` `41,290,000` / `2,980,000` (`7.2172%`); diff `+1,000,000` (`+2.4820%`) rev, `-170,000` (`-5.3968%`) prof, 2-yr bridge `+108.2199%` (`44.2983%` CAGR) | Matches to 2 dp; `S1166` superseded | **PASS** |
| `S1204` (`FY 2022-23`, `crores`) | `63,800,000` rev / `5,400,000` prof / `8.4639%` margin / `+54.5168%` rev / `+81.2081%` prof | Matches to 2 dp | **PASS** |
| `S1239` (`FY 2023-24`, `lakhs` ⚠️) | `891,000` rev / `77,000` prof / `8.6420%` margin / `-98.6034%` as-filed YoY | Preserved unmutated; unverified `crores` hypothesis computed separately | **PASS** |
| `S1266` (`FY 2024-25`, `lakhs`) | `112,460,000` rev / `10,230,000` prof / `9.0966%` margin / `+12,521.7733%` as-filed YoY | Matches to 2 dp | **PASS** |
| `2022-23 → 2024-25` 2-yr clean bridge | `+76.2696%` rev (`32.7666%` CAGR) / `+89.4444%` prof | Matches to 2 dp | **PASS** |
| `2016-17 → 2024-25` 8-yr / `2017-18 → 2024-25` 7-yr | `61.1196×` (`67.2140%` CAGR) / `11.6660×` (`42.0422%` CAGR) | Matches to 2 dp | **PASS** |
| `S1102` vs `S1190` loan chronology | `2019-06-30` − `2020-01-20` = **`-204` days** | `-204` days, `conflicting_dates` | **PASS** |

**Discrepancies found:** **0** mathematical discrepancies between independent recalculation and engine output.

## Bugs Discovered & Fixes Implemented

| # | Severity | Issue Discovered | Root Cause | Fix Implemented | Status |
|---|---|---|---|---|---|
| 1 | High (Data/UI) | Duplicate React key warning (`"C1"`) on 1-year clean company (`App.test.tsx`). | `buildExecutiveNarrative` pushed `[first.id, latest.id]` without deduplicating when `first === latest`. | Deduplicated with `[...new Set(...)]` in [narratives.ts](file:///c:/Mugi/Projects/Filesure/src/data/narratives.ts). | **Fixed & Verified** (0 React key warnings in `vitest`) |
| 2 | Medium (A11y) | Screen readers read Header download button as `"Download Original JSON JSON"` due to two responsive `<span>` labels. | No explicit `aria-label` overriding dual spans in [Header.tsx](file:///c:/Mugi/Projects/Filesure/src/components/Header.tsx). | Added `aria-label="Download Original JSON"` and `pr-4` scroll clearance on `<nav>`. | **Fixed & Verified** (RTL + browser QA) |
| 3 | Medium (UX Consistency) | Switching Display Unit (`₹ Crores` / `Exact ₹`) updated KPIs/charts/tables/governance/explorer, but `ExecutiveSummary` headline & bullets stayed in `₹ Lakhs`. | `ExecutiveSummary` read precomputed `lakhs` prose from `analysis.executiveNarrative`. | Exported `buildExecutiveNarrative(..., displayUnit)` and memoized in [ExecutiveSummary.tsx](file:///c:/Mugi/Projects/Filesure/src/components/ExecutiveSummary.tsx). | **Fixed & Verified** (RTL + browser QA: `₹0.18 Cr` → `₹11.25 Cr`) |
| 4 | Medium (A11y) | Recharts `<ResponsiveContainer>` blocks lacked semantic accessible image labels. | Charts rendered raw `<div>` wrappers without `role="img"` / `aria-label`. | Wrapped all 3 charts in `<figure role="img" aria-label="…">` in [FinancialCharts.tsx](file:///c:/Mugi/Projects/Filesure/src/components/FinancialCharts.tsx). | **Fixed & Verified** (browser QA verified all 3 `<figure>` labels) |
| 5 | Medium (Perf/Build) | Single JS chunk exceeded 500 kB (`836.84 kB`), triggering Vite build warning. | No Rollup `manualChunks` configured. | Added `recharts` & `data` (`zod`, `lucide-react`) manual chunks in [vite.config.ts](file:///c:/Mugi/Projects/Filesure/vite.config.ts). Removed empty `react-vendor` chunk discovered on first build. | **Fixed & Verified** (`0` build warnings) |
| 6 | Low-Medium (UI) | Recharts bar animation lagged behind updated SVG X-axis ticks during dynamic `768px → 390px` viewport shrink and `Log ↔ Linear` switches. | Default Recharts transitions (`isAnimationActive={true}`) + un-debounced `ResponsiveContainer` resize. | Set `isAnimationActive={false}` on all `<Bar>` / `<Line>` series and `debounce={50}` on `<ResponsiveContainer>` in [FinancialCharts.tsx](file:///c:/Mugi/Projects/Filesure/src/components/FinancialCharts.tsx). | **Fixed; tests/build pass** *(dynamic resize gesture not re-run visually after final edit)* |
| 7 | Tooling | `@testing-library/react` & `@testing-library/jest-dom` failed typecheck/load due to missing `@testing-library/dom`. | `--legacy-peer-deps` skipped the peer dependency. | Installed `@testing-library/dom` in `devDependencies`. | **Fixed & Verified** |

## Test Results Matrix (Passed / Failed / Blocked / Untested)

### Passed
- **Typecheck (`tsc --noEmit`):** 0 errors.
- **Automated Vitest Suite (`npm test`):** **7/7 test files, 41/41 tests passed** (`13.65s`):
  - `src/data/__tests__/dates.test.ts` — 6/6 passed
  - `src/data/__tests__/units.test.ts` — 4/4 passed
  - `src/data/__tests__/schemas.test.ts` — 4/4 passed
  - `src/data/__tests__/pipeline.test.ts` — 8/8 passed
  - `src/data/__tests__/synthetic.test.ts` — 7/7 passed
  - `src/data/__tests__/qa-edge-cases.test.ts` — 6/6 passed
  - `src/components/__tests__/App.test.tsx` — 6/6 passed
- **Production Build (`npm run build`):** Built cleanly in `7.16s` with **0 warnings**:
  - `dist/index.html` — `0.99 kB` (`gzip: 0.52 kB`)
  - `dist/assets/index-pzPrxUAN.css` — `33.44 kB` (`gzip: 6.69 kB`)
  - `dist/assets/data-C-0nkXdj.js` — `74.28 kB` (`gzip: 18.26 kB`)
  - `dist/assets/index-C5aZvBEK.js` — `350.13 kB` (`gzip: 100.14 kB`)
  - `dist/assets/recharts-gtOYdPF1.js` — `411.66 kB` (`gzip: 112.50 kB`)
- **Responsive Browser QA (4 viewports on `http://localhost:4173`):**
  - `360×800`: **0px overflow** (`344.8px <= 360px`), charts clean (`279.2px`), header `93.63px`, horizontal nav scrolling smooth.
  - `390×844` (fresh load): **0px overflow** (`375.2px <= 390px`), charts clean (`309.6px`), header `93.63px`.
  - `768×1024`: **0px overflow** (`752.8px <= 768px`), charts clean (`663.2px`), all 6 nav items fit single row, header `130.45px`.
  - `1440×900`: **0px overflow** (`1424.8px <= 1440px`), charts clean (`661.06px`, `455.74px`, `1174.40px`), header `112.46px`.
- **Console / Page Errors:** **0 console errors, 0 uncaught page errors** across all browser QA steps.
- **Accessibility & Functional Browser Checks:** Unit toggle sync (H2 + KPIs), `aria-label` on JSON button, `role="img"` + `aria-label` on all 3 chart `<figure>` wrappers, `Log ↔ Linear` scale ticks (`0.1Cr–10Cr` ↔ `0Cr–10Cr`).

### Failed
- None remaining after fixes.

### Blocked
- Direct `page.evaluate()` script execution was unavailable inside the browser sandbox; horizontal overflow was instead measured rigorously via `html`/`body` `boundingBox()` widths against `viewportSize().width` plus horizontal `mouse.wheel(400, 0)` confirming `htmlBox.x === 0`.

### Untested / Deferred
- Visual re-test of the **dynamic `768px → 390px` shrink gesture** after adding `isAnimationActive={false}` and `debounce={50}` (fix verified by `tsc`, `vitest`, and `vite build`; will also be re-checked live after Vercel deployment in Phase 05).
- Physical iOS Safari / Android Chrome hardware testing (only desktop Chromium viewport emulation was performed).
- Automated contrast ratio tooling (e.g., axe/Lighthouse) — contrast was reviewed manually via palette tokens and visual inspection.
- Recharts `width(0) and height(0)` stderr notice inside `jsdom` (cosmetic test-runner artifact because jsdom lacks layout geometry; does not occur in real browsers).
- End-to-end filesystem verification of the downloaded JSON file contents (Blob URL creation & `<a download>` click were verified via spy; live browser download inspection can be spot-checked in Phase 05).

## Files Created or Modified

- Created:
  - `src/data/__tests__/qa-edge-cases.test.ts`
  - `src/components/__tests__/App.test.tsx`
  - `reports/phase-04-testing.md`
- Modified:
  - `package.json`, `package-lock.json` (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/dom`, `jsdom`)
  - `vitest.config.ts` (`include: ['src/**/*.test.{ts,tsx}']`)
  - `vite.config.ts` (Rollup `manualChunks`)
  - `src/data/narratives.ts` (exported `buildExecutiveNarrative`, deduplicated `sourceFilingIds`)
  - `src/components/ExecutiveSummary.tsx` (unit-synced narrative + show all source chips)
  - `src/components/Header.tsx` (`title` tooltip on long name, `aria-label`, nav `pr-4`)
  - `src/components/FinancialCharts.tsx` (`<figure role="img" aria-label>`, `isAnimationActive={false}`, `debounce={50}`)
- Untouched: `filings.json` (SHA-256 unchanged).

## Evidence

- Host-verified tablet (`768×1024`) screenshot: [final_step_58.png](file:///C:/Users/Mugi/.gemini/antigravity/brain/69df22a3-f795-4ea5-b10a-d7ff0713c0b9/browser_evidence/5c4be1ad-5c7a-4fca-a376-2577cd4321b0/final_step_58.png)
- Terminal outputs: `tsc --noEmit` (0 errors), `vitest run` (`7 passed | 41 passed`), `vite build` (0 warnings, `7.16s`), `SHA256: BA2E47F2F4185975D3F34483F1397BAF8E0A6DB06C57D84D1BADDD862DADFF1C`.

## Final Quality Assessment

**Ready for deployment (Phase 05).** All financial calculations match independent source recalculation exactly, all 41 automated tests pass with zero code errors or build warnings, all 4 viewports render cleanly with zero console errors or horizontal overflow, and remaining untested items (physical devices, post-edit shrink gesture, Lighthouse/axe audit) are transparently documented.

## Completion Status

**COMPLETE — Phase 04 (Quality Assurance and Product Polish).** Preview server stopped cleanly. Waiting for explicit approval to proceed to **Phase 05: Deploy and Verify**.
