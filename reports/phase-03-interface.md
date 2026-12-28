# Phase 03 — FileSure Company Story Interface

## Objective

Design and build a polished, responsive, institutional-grade React + TypeScript + Tailwind CSS + Recharts interface on top of the Phase 02 deterministic data engine (`src/data/`), targeting Chartered Accountants, corporate lawyers, and business owners — with **zero duplicated financial calculations inside React components**, transparent anomaly handling, byte-identical original JSON download, and real visual verification.

## Work Completed

### 1. Project & Styling Configuration
- Updated [package.json](file:///c:/Mugi/Projects/Filesure/package.json), [vite.config.ts](file:///c:/Mugi/Projects/Filesure/vite.config.ts), and [tsconfig.json](file:///c:/Mugi/Projects/Filesure/tsconfig.json) for React 19, Tailwind CSS v4 (`@tailwindcss/vite`), Recharts 2.15, and Lucide icons.
- Created [index.html](file:///c:/Mugi/Projects/Filesure/index.html) (`Inter` + `JetBrains Mono` typography) and [index.css](file:///c:/Mugi/Projects/Filesure/src/index.css) with restrained financial design tokens (`#F8F9FB` canvas, `#FFFFFF` surface, `#1E3A5F` deep navy, `#0F766E` teal profit, `#BE123C` rose loss/error, `#B45309` amber warning), `tabular-nums`, and a diagonal hatch utility for missing periods.

### 2. Implemented Screens & Components (`src/components/` & `src/utils/`)
- [download.ts](file:///c:/Mugi/Projects/Filesure/src/utils/download.ts) — Downloads the exact unmodified `analysis.rawText` bytes via Blob URL as `tarangini-packaging-private-limited-original-filings.json`.
- [format.ts](file:///c:/Mugi/Projects/Filesure/src/utils/format.ts) — Presentation-only date (`11 Jul 2016`), compact FY (`'23-24`), and unit label helpers.
- [Badges.tsx](file:///c:/Mugi/Projects/Filesure/src/components/ui/Badges.tsx) — `SeverityBadge`, `CategoryBadge`, `ResolutionBadge`, `VerificationLabel`, and clickable `FilingIdChip` linking directly to provenance.
- [States.tsx](file:///c:/Mugi/Projects/Filesure/src/components/States.tsx) — Dedicated `LoadingState`, `EmptyCompanyState`, `InvalidJsonState`, `ValidationWarningBanner`, and `NoAnomalyState`.
- [Header.tsx](file:///c:/Mugi/Projects/Filesure/src/components/Header.tsx) — Sticky header with `FS` mark, company identity (`Tarangini Packaging Private Limited`), `Fictional dataset` badge, incorporation date (`11 Jul 2016`), filing counts (`19 filings / 18 unique IDs`), reporting span (`FY 2016-17 – 2024-25`), data-quality status, primary **Download Original JSON** button, and active-section anchor navigation. Compact single-row mobile top bar (`93.6px` total sticky header height on `375px`).
- [ExecutiveSummary.tsx](file:///c:/Mugi/Projects/Filesure/src/components/ExecutiveSummary.tsx) — 60-second grounded narrative card with clickable filing citations, 4 KPI cards (`Latest Revenue`, `Latest Net Profit`, `Net Profit Margin`, `Data-Quality Status`), global **Display Unit switcher** (`₹ Lakhs` / `₹ Crores` / `Exact ₹`), and optional **Unverified `crores` hypothesis preview toggle** for `FY 2023-24`.
- [FinancialCharts.tsx](file:///c:/Mugi/Projects/Filesure/src/components/FinancialCharts.tsx) — Three Recharts visualizations + canonical summary table:
  - **Revenue Trend** bar chart (with `Linear` / `Log` toggle, amber flagged bar for `FY 2023-24`, optional dashed amber hypothetical overlay bar, and hatched `Missing` `ReferenceArea` for `FY 2020-21` plotted as `null`, never zero).
  - **Net Profit & Loss** bar chart (teal profit, rose loss below `ReferenceLine y={0}`, `Missing` gap slot, optional hypothesis overlay).
  - **Net Profit Margin (%)** line chart (`connectNulls={false}` breaking cleanly across `FY 2020-21`, visibly illustrating margin continuity across `8.46% → 8.64% → 9.10%`).
  - **Year-by-Year Financial Table** with clickable source pills, `Revised`/`Review` indicators, raw unit column, and strict YoY vs multi-year bridge labeling.
- [CompanyTimeline.tsx](file:///c:/Mugi/Projects/Filesure/src/components/CompanyTimeline.tsx) — Dual-mode timeline (**By Financial Year** expandable accordion including explicit `FY 2020-21 — Missing Accounts` card showing `S1130`/`S1131`, and **By Filing Date** chronological view with `Show all / Show fewer` support for long histories), filterable by `All`, `Financials & returns`, `Governance & debt`, and `Flagged / revised`.
- [AnomalyCenter.tsx](file:///c:/Mugi/Projects/Filesure/src/components/AnomalyCenter.tsx) — Category tabs (`All findings: 19`, `Data Errors: 2`, `Warnings: 9`, `Business Observations: 8`), severity & calculation-impact pills, expandable cards showing explanation, detection reason, handling decision, calculation impact, verification status, deterministic anomaly ID, and clickable source filing chips (`NoAnomalyState` shown when empty).
- [GovernancePanel.tsx](file:///c:/Mugi/Projects/Filesure/src/components/GovernancePanel.tsx) — Current derived directors & event log, incorporation capital (explicitly noting unspecified authorized/paid-up type), share allotment (`15,000` shares, implied `₹300/share`), shareholder count continuity grid (`—` for missing Annual Returns), and `Sample Bank` loan lifecycle clearly marked **`Conflicting dates`**.
- [FilingsExplorer.tsx](file:///c:/Mugi/Projects/Filesure/src/components/FilingsExplorer.tsx) — Searchable, form-filterable, status-filterable, expandable explorer preserving all 19 original records in raw dataset order, comparing raw vs normalized dates/amounts with inline JSON preview and `Inspect` button.
- [SourceDrawer.tsx](file:///c:/Mugi/Projects/Filesure/src/components/SourceDrawer.tsx) — Desktop slide-over (`max-w-lg`) / mobile bottom sheet (`max-h-[86vh]`) displaying exact unmodified raw JSON, copy-to-clipboard button, normalized metadata, and linked anomaly findings. Closes via `Escape` or backdrop click.
- [App.tsx](file:///c:/Mugi/Projects/Filesure/src/App.tsx) & [main.tsx](file:///c:/Mugi/Projects/Filesure/src/main.tsx) — Thin orchestration shell wiring `analyzeFilingsJson(getBundledRawJsonText())`, scroll-spy `IntersectionObserver`, global UI state (`displayUnit`, `showHypothesis`, `selectedRecords`), and all interface states (`isLoading`, `malformed_json`, `invalid_metadata`, `empty`).

## Design Decisions & Data-Engine Integration

- **Zero financial math in React:** Every KPI, chart value, margin, YoY/2-year comparison, CAGR, hypothesis, loan status, director list, anomaly, and narrative originates from `CompanyAnalysis`. Components only call `fromInrToUnit` / `formatInr` for display unit conversion.
- **Restrained institutional aesthetic:** Flat `1px` slate borders, subtle off-white canvas, deep navy + muted teal data colors, rose/amber strictly reserved for losses, data errors, and warnings — avoiding gradients, glassmorphism, or decorative clutter.
- **Honest anomaly visibility:** `S1239` defaults to as-filed (`₹8.91 L`) everywhere; the optional dashed `crores` overlay is explicitly labeled *"Unverified hypothesis"*. Missing `FY 2020-21` renders as a shaded gap / line break (`null`), never zero.
- **Single-source-of-truth JSON export:** Downloads `analysis.rawText` loaded via Vite's `filings.json?raw` import — never serialized from transformed normalized objects.

## Responsive Behaviour

- **Desktop (`1440×900`):** 4-column KPI strip, side-by-side Revenue (`7 col`) & Profit (`5 col`) charts, full-width margin line chart, 3-column Governance & Debt grid, right slide-over provenance drawer.
- **Tablet (`768px`):** 2×2 KPI strip, stacked full-width charts, horizontal scroll confined inside table containers.
- **Mobile (`375×812`):** Compact single-row sticky header (`93.6px` height) with scrollable anchor tabs, single-column layout, zero horizontal page overflow (`html` width `360px <= 375px`), bottom-sheet provenance drawer, and responsive chart containers.

## Files Created or Modified

- Created: `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`, `src/utils/download.ts`, `src/utils/format.ts`, `src/components/ui/Badges.tsx`, `src/components/States.tsx`, `src/components/Header.tsx`, `src/components/ExecutiveSummary.tsx`, `src/components/FinancialCharts.tsx`, `src/components/CompanyTimeline.tsx`, `src/components/AnomalyCenter.tsx`, `src/components/GovernancePanel.tsx`, `src/components/FilingsExplorer.tsx`, `src/components/SourceDrawer.tsx`, `reports/phase-03-interface.md`.
- Modified: `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `src/data/narratives.ts` (fixed `revisionDelta` null/undefined bug), `src/data/__tests__/pipeline.test.ts` (added regression check for `1 revised filing(s)`).
- Untouched: `filings.json`.

## Tests and Verification Results

1. **Typecheck (`npm run typecheck`):** `tsc --noEmit` → **0 errors** (exit code 0).
2. **Unit & regression tests (`npm test`):** **5/5 test files passed, 29/29 tests passed** (`1.88s`), including new assertion confirming `cautionBanner` reports `"1 revised filing(s)"`.
3. **Production build (`npm run build`):** `vite build` → **2079 modules transformed**, built in `8.60s`:
   - `dist/index.html` `0.83 kB` (`gzip: 0.47 kB`)
   - `dist/assets/index-Da53vj7k.css` `33.33 kB` (`gzip: 6.69 kB`)
   - `dist/assets/index-V3WaW1BX.js` `836.84 kB` (`gzip: 231.46 kB`) *(Vite >500 kB chunk warning due to Recharts bundle; candidate for Phase 04 code-splitting)*.
4. **Live browser verification (`http://localhost:4173` via `vite preview`):**
   - Verified desktop (`1440×900`) and mobile (`375×812`) rendering.
   - **0 console errors**; **0 horizontal page overflow** on desktop (`1424.8px <= 1440px`) and mobile (`360px <= 375px`).
   - Verified interactive flows: `₹ Crores` unit toggle (`₹1,124.60 L` → `₹11.25 Cr`), `Compare hypothetical crores` overlay (dashed bars + `hyp. ₹8.91 Cr` / `hyp. ₹0.77 Cr` table lines), `Data Errors` tab filter (`2` findings → `19` all), `S1190` and `S1239` provenance drawer open + `Escape` close, `Original Filings Explorer` search (`"S1081"` → 2 rows preserving `#6` duplicate and `#7` primary).

## Problems Identified & Resolved

1. **Data-engine bug caught via real screenshot inspection (`src/data/narratives.ts`):** `fy.accounts?.revisionDelta !== null` evaluated to `true` on `FY 2020-21` (where `accounts` is `null`, so optional chaining returned `undefined`), causing the caution banner to say `"2 revised filing(s)"`. **Fixed** to `Boolean(fy.accounts?.revisionDelta)` and guarded by a new Vitest assertion in `pipeline.test.ts` — confirmed `"1 revised filing(s)"` in browser re-verification.
2. **Invalid nested button in `AnomalyCenter.tsx`:** Filing ID pill inside the collapsed accordion header `<button>` toggled the accordion instead of opening the provenance drawer. **Fixed** by splitting header row into a flex `div` with sibling `<button>` controls — confirmed clicking `S1239` opens the drawer directly.
3. **Mobile sticky header height (`211.2px` at `375×812`):** Wrapped metadata & button consumed ~26% of the mobile viewport. **Fixed** with a compact single-row mobile top bar (`93.6px` total sticky height).
4. **Margin chart tick spacing (`1440×900`):** `-18%` y-axis tick sat tight against `'16-17`. **Fixed** with `XAxis padding={{ left: 16, right: 16 }}` and wider margins/Y-axis width.

## Remaining Limitations

- **Narrative unit syncing:** `ExecutiveSummary` narrative prose currently stays formatted in `₹ Lakhs` even when the user switches the Display Unit toggle to `₹ Crores` or `Exact ₹` (KPIs, charts, tables, timeline, governance, and explorer all update dynamically). Candidate refinement for Phase 04.
- **Bundle size warning:** Single JS chunk is `836.84 kB` minified (`231.46 kB` gzip), driven largely by Recharts. Manual chunk splitting in `vite.config.ts` is planned for Phase 04.
- **UI component tests:** Phase 04 will add dedicated React Testing Library tests covering `LoadingState`, `EmptyCompanyState`, `InvalidJsonState`, `NoAnomalyState`, toggles, filters, and drawer keyboard interactions.
- **Preview server:** Stopped cleanly after verification; not deployed publicly yet (scheduled for Phase 05).

## Evidence

- Host-verified mobile screenshots (before & after header/banner fixes):
  - Before: [final_step_19.png](file:///C:/Users/Mugi/.gemini/antigravity/brain/69df22a3-f795-4ea5-b10a-d7ff0713c0b9/browser_evidence/5c4be1ad-5c7a-4fca-a376-2577cd4321b0/final_step_19.png)
  - After: [final_step_31.png](file:///C:/Users/Mugi/.gemini/antigravity/brain/69df22a3-f795-4ea5-b10a-d7ff0713c0b9/browser_evidence/5c4be1ad-5c7a-4fca-a376-2577cd4321b0/final_step_31.png)
- Terminal outputs: `tsc --noEmit` (0 errors), `vitest run` (29/29 passed), `vite build` (`dist/` built in `8.60s`).

## Completion Status

**COMPLETE — Phase 03 (FileSure Company Story Interface).** Ready for explicit approval to proceed to **Phase 04: Polish and Test**.
