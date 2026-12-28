import { useMemo } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import type { CompanyAnalysis, MonetaryUnit } from '../data';
import { buildExecutiveNarrative, formatInr, formatPct } from '../data';
import { ValidationWarningBanner } from './States';
import { FilingIdChip } from './ui/Badges';

export function ExecutiveSummary({
  analysis,
  displayUnit,
  onChangeDisplayUnit,
  showHypothesis,
  onToggleHypothesis,
  onSelectFiling,
  onJumpToAnomalies,
}: {
  analysis: CompanyAnalysis;
  displayUnit: MonetaryUnit;
  onChangeDisplayUnit: (u: MonetaryUnit) => void;
  showHypothesis: boolean;
  onToggleHypothesis: () => void;
  onSelectFiling: (id: string) => void;
  onJumpToAnomalies: () => void;
}) {
  const reported = analysis.financialYears.filter((fy) => fy.status === 'reported' && fy.accounts);
  const latest = reported[reported.length - 1] ?? null;
  const hasHypothesis = analysis.financialYears.some((fy) => fy.suspectedUnitHypothesis !== null);
  const bridge = analysis.longHorizonMetrics.latestCleanTwoYearBridge;
  const firstFull = analysis.longHorizonMetrics.firstFullYearToLatest;

  const narrative = useMemo(
    () =>
      buildExecutiveNarrative(
        analysis.metadata.company,
        {
          financialYears: analysis.financialYears,
          longHorizonMetrics: analysis.longHorizonMetrics,
          governance: analysis.governance,
        },
        analysis.anomalies,
        displayUnit,
      ),
    [analysis, displayUnit],
  );

  const units: Array<{ value: MonetaryUnit; label: string }> = [
    { value: 'lakhs', label: '₹ Lakhs' },
    { value: 'crores', label: '₹ Crores' },
    { value: 'rupees', label: 'Exact ₹' },
  ];

  return (
    <section id="overview" className="scroll-mt-32 space-y-5">
      <ValidationWarningBanner
        dataErrors={analysis.counts.dataErrors}
        warnings={analysis.counts.warnings}
        onJumpToAnomalies={onJumpToAnomalies}
      />

      {/* Executive Story Card + View Controls */}
      <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
              Executive Summary
            </p>
            <h2 className="mt-1.5 text-lg font-semibold leading-snug text-ink sm:text-xl">
              {narrative.headline}
            </h2>
            {narrative.cautionBanner && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded border border-amber-border/80 bg-amber-soft/60 px-2.5 py-1 text-xs font-medium text-amber-ink">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {narrative.cautionBanner}
              </p>
            )}
          </div>

          {/* Global Display Controls */}
          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
            <div
              className="inline-flex rounded-md border border-line bg-subtle p-0.5"
              role="group"
              aria-label="Currency display unit"
            >
              {units.map((u) => (
                <button
                  key={u.value}
                  type="button"
                  onClick={() => onChangeDisplayUnit(u.value)}
                  className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    displayUnit === u.value
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grounded evidence bullets */}
        <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
          {narrative.bullets.map((bullet, idx) => (
            <li key={idx} className="flex flex-col gap-1.5 text-sm leading-relaxed text-ink-muted sm:flex-row sm:items-baseline sm:gap-2">
              <span className="hidden text-navy/60 sm:inline" aria-hidden="true">
                •
              </span>
              <span className="min-w-0 flex-1">{bullet.text}</span>
              {bullet.sourceFilingIds.length > 0 && (
                <span className="flex shrink-0 flex-wrap gap-1">
                  {bullet.sourceFilingIds.map((fid) => (
                    <FilingIdChip key={fid} id={fid} onSelect={onSelectFiling} />
                  ))}
                </span>
              )}
            </li>
          ))}
        </ul>

        {hasHypothesis && (
          <div className="mt-4 flex flex-col gap-2 rounded-md border border-dashed border-line-strong bg-subtle/60 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ink-muted">
              <span className="font-medium text-ink">Unverified scale preview:</span> Compare
              as-filed FY 2023-24 figures against a hypothetical <code className="font-mono text-[11px]">crores</code> reading (does not alter source data).
            </p>
            <button
              type="button"
              onClick={onToggleHypothesis}
              aria-pressed={showHypothesis}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                showHypothesis
                  ? 'border-amber-border bg-amber-soft text-amber-ink'
                  : 'border-line-strong bg-surface text-ink hover:bg-subtle'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${showHypothesis ? 'bg-amber-accent' : 'bg-line-strong'}`}
                aria-hidden="true"
              />
              {showHypothesis ? 'Hypothesis overlay: ON' : 'Compare hypothetical crores'}
            </button>
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label={latest ? `Latest Revenue (FY ${latest.fy})` : 'Latest Revenue'}
          value={latest?.accounts ? formatInr(latest.accounts.revenueInr, displayUnit) : 'N/A'}
          subtext={
            bridge
              ? `${formatPct(bridge.revenuePct, { signed: true })} vs FY ${bridge.fromFy} (2-yr clean bridge)`
              : firstFull
                ? `${formatPct(firstFull.revenueCagrPct)} CAGR from FY ${firstFull.fromFy}`
                : 'No prior comparison available'
          }
          filingId={latest?.accounts?.canonicalFilingId ?? null}
          onSelectFiling={onSelectFiling}
        />

        <KpiCard
          label={latest ? `Latest Net Profit (FY ${latest.fy})` : 'Latest Net Profit'}
          value={latest?.accounts ? formatInr(latest.accounts.profitInr, displayUnit) : 'N/A'}
          valueTone={
            latest?.accounts && latest.accounts.profitInr < 0 ? 'negative' : 'positive'
          }
          subtext={
            bridge
              ? `${formatPct(bridge.profitPct, { signed: true })} vs FY ${bridge.fromFy} (2-yr clean bridge)`
              : 'Based on canonical Accounts filing'
          }
          filingId={latest?.accounts?.canonicalFilingId ?? null}
          onSelectFiling={onSelectFiling}
        />

        <KpiCard
          label={latest ? `Net Profit Margin (FY ${latest.fy})` : 'Net Profit Margin'}
          value={formatPct(latest?.accounts?.netMarginPct ?? null)}
          subtext={
            firstFull
              ? `${firstFull.revenueMultiple?.toFixed(1) ?? '—'}× rev growth since FY ${firstFull.fromFy} (${formatPct(firstFull.revenueCagrPct)} CAGR)`
              : 'Profit ÷ Revenue'
          }
          filingId={latest?.accounts?.canonicalFilingId ?? null}
          onSelectFiling={onSelectFiling}
        />

        <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-faint">Data-Quality Status</span>
            <button
              type="button"
              onClick={onJumpToAnomalies}
              className="inline-flex cursor-pointer items-center gap-0.5 text-xs font-medium text-navy hover:underline"
            >
              Inspect
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums">
            <div>
              <span className="text-2xl font-semibold tracking-tight text-rose-ink">
                {analysis.counts.dataErrors}
              </span>
              <span className="ml-1 text-xs text-ink-faint">errors</span>
            </div>
            <div>
              <span className="text-2xl font-semibold tracking-tight text-amber-ink">
                {analysis.counts.warnings}
              </span>
              <span className="ml-1 text-xs text-ink-faint">warnings</span>
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-ink-muted">
                {analysis.counts.businessObservations}
              </span>
              <span className="ml-1 text-xs text-ink-faint">notes</span>
            </div>
          </div>
          <p className="mt-2 text-xs text-ink-faint">
            {analysis.counts.reportedAccountsYears}/{analysis.counts.financialYearsInSpan} FYs with
            Accounts · {analysis.counts.presentAnnualReturns}/{analysis.counts.financialYearsInSpan}{' '}
            Annual Returns
          </p>
        </div>
      </div>
    </section>
  );
}

function KpiCard({
  label,
  value,
  subtext,
  valueTone = 'default',
  filingId,
  onSelectFiling,
}: {
  label: string;
  value: string;
  subtext: string;
  valueTone?: 'default' | 'positive' | 'negative';
  filingId: string | null;
  onSelectFiling: (id: string) => void;
}) {
  const toneClass =
    valueTone === 'negative'
      ? 'text-rose-ink'
      : valueTone === 'positive'
        ? 'text-teal'
        : 'text-ink';

  return (
    <div className="flex flex-col justify-between rounded-lg border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-ink-faint">{label}</span>
        {filingId && <FilingIdChip id={filingId} onSelect={onSelectFiling} />}
      </div>
      <div className={`mt-2 text-2xl font-semibold tracking-tight tabular-nums ${toneClass}`}>
        {value}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-ink-faint">{subtext}</p>
    </div>
  );
}
