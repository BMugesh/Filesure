import { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CompanyAnalysis, FinancialYearResult, MonetaryUnit } from '../data';
import { formatInr, formatPct, fromInrToUnit } from '../data';
import { axisUnitSuffix, shortFyLabel, unitShortLabel } from '../utils/format';
import { FilingIdChip } from './ui/Badges';

interface ChartRow {
  fy: string;
  label: string;
  status: FinancialYearResult['status'];
  revenueDisplay: number | null;
  revenueInr: number | null;
  profitDisplay: number | null;
  profitInr: number | null;
  marginPct: number | null;
  hypRevenueDisplay: number | null;
  hypRevenueInr: number | null;
  hypProfitDisplay: number | null;
  hypProfitInr: number | null;
  hasHypothesis: boolean;
  isRevised: boolean;
  isPartial: boolean;
  reportedUnit: MonetaryUnit | null;
  filingId: string | null;
}

export function FinancialCharts({
  analysis,
  displayUnit,
  showHypothesis,
  onSelectFiling,
}: {
  analysis: CompanyAnalysis;
  displayUnit: MonetaryUnit;
  showHypothesis: boolean;
  onSelectFiling: (id: string) => void;
}) {
  const [scaleMode, setScaleMode] = useState<'linear' | 'log'>('linear');

  const chartData: ChartRow[] = useMemo(() => {
    return analysis.financialYears.map((row) => {
      const acc = row.accounts;
      const hyp = row.suspectedUnitHypothesis;
      const revInr = acc?.revenueInr ?? null;
      const profInr = acc?.profitInr ?? null;
      return {
        fy: row.fy,
        label: shortFyLabel(row.fy),
        status: row.status,
        revenueDisplay: revInr !== null ? fromInrToUnit(revInr, displayUnit) : null,
        revenueInr: revInr,
        profitDisplay: profInr !== null ? fromInrToUnit(profInr, displayUnit) : null,
        profitInr: profInr,
        marginPct: acc?.netMarginPct ?? null,
        hypRevenueDisplay:
          hyp !== null && showHypothesis ? fromInrToUnit(hyp.revenueInr, displayUnit) : null,
        hypRevenueInr: hyp?.revenueInr ?? null,
        hypProfitDisplay:
          hyp !== null && showHypothesis ? fromInrToUnit(hyp.profitInr, displayUnit) : null,
        hypProfitInr: hyp?.profitInr ?? null,
        hasHypothesis: hyp !== null,
        isRevised: Boolean(acc?.isRevised),
        isPartial: row.isPartialOperatingYear,
        reportedUnit: acc?.reportedUnit ?? null,
        filingId: acc?.canonicalFilingId ?? null,
      };
    });
  }, [analysis.financialYears, displayUnit, showHypothesis]);

  const missingLabels = chartData.filter((d) => d.status !== 'reported').map((d) => d.label);
  const canUseLog = chartData.every(
    (d) => d.revenueDisplay === null || d.revenueDisplay > 0,
  );
  const effectiveScale = scaleMode === 'log' && canUseLog ? 'log' : 'linear';
  const suffix = axisUnitSuffix(displayUnit);

  return (
    <section id="financials" className="scroll-mt-32 space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink sm:text-lg">Financial Overview</h2>
          <p className="text-xs text-ink-muted sm:text-sm">
            Canonical Accounts normalized to {unitShortLabel(displayUnit)}. Missing periods are
            left blank — never plotted as zero.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canUseLog && (
            <div
              className="inline-flex rounded-md border border-line bg-surface p-0.5"
              role="group"
              aria-label="Revenue axis scale"
            >
              {(['linear', 'log'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setScaleMode(mode)}
                  className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                    effectiveScale === mode
                      ? 'bg-navy text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Primary Charts Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Revenue Trend */}
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">Revenue Trend</h3>
              <p className="text-xs text-ink-faint">
                Annual revenue ({unitShortLabel(displayUnit)})
                {effectiveScale === 'log' ? ' · Log scale' : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-navy" aria-hidden="true" />
                As-filed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-accent" aria-hidden="true" />
                Flagged
              </span>
              {showHypothesis && (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-xs border border-dashed border-amber-accent bg-amber-soft"
                    aria-hidden="true"
                  />
                  Unverified hypothesis
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-line-strong bg-subtle" aria-hidden="true" />
                Missing FY
              </span>
            </div>
          </div>

          <figure
            className="h-[270px] w-full sm:h-[300px]"
            role="img"
            aria-label={`Annual revenue bar chart in ${unitShortLabel(displayUnit)} from ${chartData[0]?.fy ?? ''} to ${chartData[chartData.length - 1]?.fy ?? ''}. Missing financial years are left blank rather than zero.`}
          >
            <ResponsiveContainer width="100%" height="100%" debounce={50}>
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  scale={effectiveScale}
                  domain={effectiveScale === 'log' ? ['auto', 'auto'] : [0, 'auto']}
                  allowDataOverflow={false}
                  width={56}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    displayUnit === 'rupees'
                      ? `${(v / 100_000).toFixed(0)}L`
                      : `${v.toLocaleString('en-IN', { maximumFractionDigits: 1 })}${suffix}`
                  }
                />
                {missingLabels.map((lbl) => (
                  <ReferenceArea
                    key={lbl}
                    x1={lbl}
                    x2={lbl}
                    fill="#f1f5f9"
                    fillOpacity={0.9}
                    stroke="#cbd5e1"
                    strokeDasharray="3 3"
                    label={{
                      value: 'Missing',
                      position: 'insideTop',
                      fill: '#64748b',
                      fontSize: 10,
                    }}
                  />
                ))}
                <Tooltip
                  cursor={{ fill: 'rgba(30, 58, 95, 0.05)' }}
                  content={({ active, payload }) => (
                    <FinancialTooltip
                      active={active}
                      row={payload?.[0]?.payload as ChartRow | undefined}
                      displayUnit={displayUnit}
                      metric="revenue"
                      showHypothesis={showHypothesis}
                    />
                  )}
                />
                <Bar
                  dataKey="revenueDisplay"
                  name="As-filed revenue"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={38}
                  isAnimationActive={false}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.fy}
                      fill={entry.hasHypothesis ? '#b45309' : '#1e3a5f'}
                    />
                  ))}
                </Bar>
                {showHypothesis && (
                  <Bar
                    dataKey="hypRevenueDisplay"
                    name="Unverified crores hypothesis"
                    fill="#fde68a"
                    stroke="#b45309"
                    strokeDasharray="3 2"
                    strokeWidth={1.5}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={38}
                    isAnimationActive={false}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </figure>
        </div>

        {/* Profit / Loss */}
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-5 lg:col-span-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">Net Profit & Loss</h3>
              <p className="text-xs text-ink-faint">
                Annual net profit ({unitShortLabel(displayUnit)})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-teal" aria-hidden="true" />
                Profit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-accent" aria-hidden="true" />
                Loss
              </span>
            </div>
          </div>

          <figure
            className="h-[270px] w-full sm:h-[300px]"
            role="img"
            aria-label={`Annual net profit and loss bar chart in ${unitShortLabel(displayUnit)}. Losses appear below zero and missing financial years are left blank.`}
          >
            <ResponsiveContainer width="100%" height="100%" debounce={50}>
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  width={54}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    displayUnit === 'rupees'
                      ? `${(v / 100_000).toFixed(0)}L`
                      : `${v.toLocaleString('en-IN', { maximumFractionDigits: 1 })}${suffix}`
                  }
                />
                <ReferenceLine y={0} stroke="#64748b" strokeWidth={1} />
                {missingLabels.map((lbl) => (
                  <ReferenceArea
                    key={lbl}
                    x1={lbl}
                    x2={lbl}
                    fill="#f1f5f9"
                    fillOpacity={0.9}
                    stroke="#cbd5e1"
                    strokeDasharray="3 3"
                  />
                ))}
                <Tooltip
                  cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
                  content={({ active, payload }) => (
                    <FinancialTooltip
                      active={active}
                      row={payload?.[0]?.payload as ChartRow | undefined}
                      displayUnit={displayUnit}
                      metric="profit"
                      showHypothesis={showHypothesis}
                    />
                  )}
                />
                <Bar
                  dataKey="profitDisplay"
                  name="As-filed net profit"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={34}
                  isAnimationActive={false}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.fy}
                      fill={
                        entry.profitDisplay !== null && entry.profitDisplay < 0
                          ? '#be123c'
                          : entry.hasHypothesis
                            ? '#b45309'
                            : '#0f766e'
                      }
                    />
                  ))}
                </Bar>
                {showHypothesis && (
                  <Bar
                    dataKey="hypProfitDisplay"
                    name="Unverified crores hypothesis"
                    fill="#fde68a"
                    stroke="#b45309"
                    strokeDasharray="3 2"
                    strokeWidth={1.5}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={34}
                    isAnimationActive={false}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </figure>
        </div>
      </div>

      {/* Net Margin Trend (breaks cleanly across missing FY 2020-21!) */}
      <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-ink">Net Profit Margin (%)</h3>
            <p className="text-xs text-ink-faint">
              Notice how margin continuity holds across FY 2022-23 to FY 2024-25 even before
              adjusting units — a key diagnostic behind the FY 2023-24 warning.
            </p>
          </div>
        </div>
        <figure
          className="h-[200px] w-full"
          role="img"
          aria-label="Net profit margin percentage line chart breaking cleanly across missing financial years."
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 6, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                padding={{ left: 16, right: 16 }}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
              />
              <YAxis
                width={52}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <ReferenceLine y={0} stroke="#94a3b8" strokeDasharray="2 2" />
              <Tooltip
                content={({ active, payload }) => (
                  <FinancialTooltip
                    active={active}
                    row={payload?.[0]?.payload as ChartRow | undefined}
                    displayUnit={displayUnit}
                    metric="margin"
                    showHypothesis={showHypothesis}
                  />
                )}
              />
              <Line
                type="monotone"
                dataKey="marginPct"
                stroke="#1e3a5f"
                strokeWidth={2}
                connectNulls={false}
                isAnimationActive={false}
                dot={(props) => {
                  const payload = props.payload as ChartRow;
                  if (props.cx === undefined || props.cy === undefined || payload.marginPct === null) {
                    return <g key={`empty-${props.index}`} />;
                  }
                  const fill = payload.hasHypothesis
                    ? '#b45309'
                    : payload.marginPct < 0
                      ? '#be123c'
                      : '#1e3a5f';
                  return (
                    <circle
                      key={`dot-${payload.fy}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={payload.hasHypothesis ? 5 : 4}
                      fill={fill}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </figure>
      </div>

      {/* Canonical Financial Table */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="border-b border-line px-4 py-3 sm:px-5">
          <h3 className="text-sm font-semibold text-ink">Year-by-Year Financial Table</h3>
          <p className="text-xs text-ink-faint">
            Normalized from canonical Accounts records. Click any filing ID to inspect the raw
            source JSON.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-left text-xs sm:text-sm">
            <thead className="bg-subtle/70 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              <tr>
                <th className="px-4 py-2.5 sm:px-5">FY</th>
                <th className="px-3 py-2.5">Source</th>
                <th className="px-3 py-2.5">Raw Unit</th>
                <th className="px-3 py-2.5 text-right">Revenue</th>
                <th className="px-3 py-2.5 text-right">Net Profit</th>
                <th className="px-3 py-2.5 text-right">Margin</th>
                <th className="px-4 py-2.5 text-right sm:px-5">Change vs Prior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {analysis.financialYears.map((row) => {
                if (row.status === 'missing_accounts') {
                  return (
                    <tr key={row.fy} className="bg-missing-hatch text-ink-muted">
                      <td className="px-4 py-3 font-medium tabular-nums sm:px-5">FY {row.fy}</td>
                      <td className="px-3 py-3 text-xs italic" colSpan={6}>
                        No Accounts filing present — missing period (does not imply inactivity)
                      </td>
                    </tr>
                  );
                }

                if (row.status === 'conflict_excluded' || !row.accounts) {
                  return (
                    <tr key={row.fy} className="bg-rose-soft/40 text-rose-ink">
                      <td className="px-4 py-3 font-medium tabular-nums sm:px-5">FY {row.fy}</td>
                      <td className="px-3 py-3 text-xs" colSpan={6}>
                        Conflicting Accounts excluded from canonical metrics pending manual review
                      </td>
                    </tr>
                  );
                }

                const acc = row.accounts;
                const hyp = row.suspectedUnitHypothesis;
                return (
                  <tr key={row.fy} className="transition-colors hover:bg-subtle/40">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-ink tabular-nums sm:px-5">
                      FY {row.fy}
                      {row.isPartialOperatingYear && (
                        <span className="ml-1.5 rounded bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                          {row.operatingDays}d
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <FilingIdChip id={acc.canonicalFilingId} onSelect={onSelectFiling} />
                        {acc.isRevised && (
                          <span className="rounded border border-amber-border bg-amber-soft px-1.5 py-0.5 text-[10px] font-medium text-amber-ink">
                            Revised
                          </span>
                        )}
                        {hyp && (
                          <span
                            className="inline-flex items-center gap-0.5 rounded border border-amber-border bg-amber-soft px-1.5 py-0.5 text-[10px] font-medium text-amber-ink"
                            title="Suspected unit mismatch — not corrected"
                          >
                            <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                            Review
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-ink-muted">
                      {acc.reportedUnit}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-medium text-ink tabular-nums">
                      <div>{formatInr(acc.revenueInr, displayUnit)}</div>
                      {showHypothesis && hyp && (
                        <div className="text-[11px] font-normal text-amber-ink">
                          hyp. {formatInr(hyp.revenueInr, displayUnit)}
                        </div>
                      )}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums ${
                        acc.profitInr < 0 ? 'text-rose-ink' : 'text-teal'
                      }`}
                    >
                      <div>{formatInr(acc.profitInr, displayUnit)}</div>
                      {showHypothesis && hyp && (
                        <div className="text-[11px] font-normal text-amber-ink">
                          hyp. {formatInr(hyp.profitInr, displayUnit)}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right text-ink-muted tabular-nums">
                      {formatPct(acc.netMarginPct)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-xs tabular-nums sm:px-5">
                      {row.comparisons.isTrueYoY && row.comparisons.yoyRevenuePct !== null ? (
                        <div>
                          <span
                            className={
                              row.comparisons.yoyRevenuePct < 0
                                ? 'font-medium text-rose-ink'
                                : 'font-medium text-ink'
                            }
                          >
                            {formatPct(row.comparisons.yoyRevenuePct, { signed: true })} YoY
                          </span>
                          {row.comparisons.comparisonWarning && (
                            <span
                              className="ml-1 text-amber-accent"
                              title={row.comparisons.comparisonWarning}
                            >
                              *
                            </span>
                          )}
                        </div>
                      ) : row.comparisons.multiYearRevenuePct !== null &&
                        row.comparisons.gapYears !== null ? (
                        <div className="text-ink-muted" title={row.comparisons.comparisonWarning ?? undefined}>
                          {formatPct(row.comparisons.multiYearRevenuePct, { signed: true })}{' '}
                          <span className="text-[10px]">({row.comparisons.gapYears}-yr)</span>
                        </div>
                      ) : (
                        <span className="text-ink-faint">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function FinancialTooltip({
  active,
  row,
  displayUnit,
  metric,
  showHypothesis,
}: {
  active?: boolean;
  row: ChartRow | undefined;
  displayUnit: MonetaryUnit;
  metric: 'revenue' | 'profit' | 'margin';
  showHypothesis: boolean;
}) {
  if (!active || !row) return null;

  return (
    <div className="max-w-xs rounded-md border border-line-strong bg-surface p-3 text-xs shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-1.5">
        <span className="font-semibold text-ink">FY {row.fy}</span>
        {row.filingId && (
          <span className="font-mono text-[11px] text-ink-faint">{row.filingId}</span>
        )}
      </div>

      {row.status !== 'reported' ? (
        <p className="mt-2 text-ink-muted">
          {row.status === 'missing_accounts'
            ? 'Accounts filing missing — not treated as zero.'
            : 'Conflicting records excluded pending review.'}
        </p>
      ) : (
        <div className="mt-2 space-y-1 tabular-nums">
          {(metric === 'revenue' || metric === 'margin') && row.revenueInr !== null && (
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">Revenue (as-filed)</span>
              <span className="font-medium text-ink">{formatInr(row.revenueInr, displayUnit)}</span>
            </div>
          )}
          {(metric === 'profit' || metric === 'margin') && row.profitInr !== null && (
            <div className="flex justify-between gap-4">
              <span className="text-ink-muted">Net Profit</span>
              <span
                className={`font-medium ${row.profitInr < 0 ? 'text-rose-ink' : 'text-teal'}`}
              >
                {formatInr(row.profitInr, displayUnit)}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-ink-muted">Net Margin</span>
            <span className="font-medium text-ink">{formatPct(row.marginPct)}</span>
          </div>
          {row.reportedUnit && (
            <div className="flex justify-between gap-4">
              <span className="text-ink-faint">Raw unit</span>
              <span className="font-mono text-[11px] text-ink-faint">{row.reportedUnit}</span>
            </div>
          )}
          {row.isRevised && (
            <p className="pt-1 text-[11px] text-amber-ink">Revised filing (supersedes earlier version).</p>
          )}
          {row.isPartial && (
            <p className="pt-1 text-[11px] text-ink-faint">Partial initial operating year.</p>
          )}
          {row.hasHypothesis && (
            <div className="mt-1.5 rounded border border-amber-border bg-amber-soft px-2 py-1.5 text-[11px] text-amber-ink">
              <div className="font-semibold">Suspected unit mismatch (unverified)</div>
              {showHypothesis && row.hypRevenueInr !== null && row.hypProfitInr !== null && (
                <div className="mt-0.5 tabular-nums">
                  Hypothetical crores: {formatInr(row.hypRevenueInr, displayUnit)} rev ·{' '}
                  {formatInr(row.hypProfitInr, displayUnit)} profit
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
