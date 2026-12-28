import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { AnomalyCategory, AnomalyRecord, CompanyAnalysis } from '../data';
import { NoAnomalyState } from './States';
import {
  CategoryBadge,
  FilingIdChip,
  SeverityBadge,
  VerificationLabel,
} from './ui/Badges';

type CategoryFilter = 'all' | AnomalyCategory;

export function AnomalyCenter({
  analysis,
  onSelectFiling,
}: {
  analysis: CompanyAnalysis;
  onSelectFiling: (id: string) => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const a of analysis.anomalies) {
      if (a.severity === 'critical') initial.add(a.id);
    }
    return initial;
  });

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return analysis.anomalies;
    return analysis.anomalies.filter((a) => a.category === categoryFilter);
  }, [analysis.anomalies, categoryFilter]);

  const toggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const tabs: Array<{ id: CategoryFilter; label: string; count: number }> = [
    { id: 'all', label: 'All findings', count: analysis.anomalies.length },
    { id: 'data_error', label: 'Data Errors', count: analysis.counts.dataErrors },
    { id: 'warning', label: 'Warnings', count: analysis.counts.warnings },
    {
      id: 'business_observation',
      label: 'Business Observations',
      count: analysis.counts.businessObservations,
    },
  ];

  return (
    <section id="anomalies" className="scroll-mt-32 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-ink sm:text-lg">
          Data Quality & Anomaly Register
        </h2>
        <p className="text-xs text-ink-muted sm:text-sm">
          Objective data errors and completeness warnings are separated from genuine business
          observations. Every issue documents detection logic, handling, and calculation impact.
        </p>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter anomaly categories">
        {tabs.map((tab) => {
          const active = categoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategoryFilter(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-navy bg-navy text-white'
                  : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-subtle text-ink-faint'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <NoAnomalyState filterActive={analysis.anomalies.length > 0 && categoryFilter !== 'all'} />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <AnomalyCard
              key={item.id}
              anomaly={item}
              expanded={expandedIds.has(item.id)}
              onToggle={() => toggle(item.id)}
              onSelectFiling={onSelectFiling}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function AnomalyCard({
  anomaly,
  expanded,
  onToggle,
  onSelectFiling,
}: {
  anomaly: AnomalyRecord;
  expanded: boolean;
  onToggle: () => void;
  onSelectFiling: (id: string) => void;
}) {
  const accentBorder =
    anomaly.severity === 'critical'
      ? anomaly.category === 'data_error'
        ? 'border-l-rose-accent'
        : 'border-l-amber-accent'
      : anomaly.category === 'business_observation'
        ? 'border-l-navy/50'
        : 'border-l-line-strong';

  return (
    <div
      className={`overflow-hidden rounded-lg border border-l-[3px] border-line bg-surface ${accentBorder}`}
    >
      <div className="flex w-full items-start justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-subtle/40 sm:px-5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          {expanded ? (
            <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
          ) : (
            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
          )}
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <SeverityBadge severity={anomaly.severity} />
              <CategoryBadge category={anomaly.category} />
              <span
                className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${
                  anomaly.affectsCalculations
                    ? 'border-amber-border bg-amber-soft/70 text-amber-ink'
                    : 'border-line bg-subtle text-ink-faint'
                }`}
              >
                {anomaly.affectsCalculations ? 'Affects calculations' : 'No calc mutation'}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-ink">{anomaly.title}</h3>
            {!expanded && (
              <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                {anomaly.explanation}
              </p>
            )}
          </div>
        </button>

        <div className="hidden shrink-0 flex-wrap justify-end gap-1 pt-0.5 sm:flex">
          {anomaly.affectedFilingIds.slice(0, 3).map((fid) => (
            <FilingIdChip key={fid} id={fid} onSelect={onSelectFiling} />
          ))}
          {anomaly.affectedFilingIds.length > 3 && (
            <span className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
              +{anomaly.affectedFilingIds.length - 3}
            </span>
          )}
        </div>
      </div>

      {expanded && (
        <div className="space-y-3 border-t border-line bg-subtle/25 px-4 py-4 text-xs sm:px-5 sm:text-sm">
          <p className="leading-relaxed text-ink-muted">{anomaly.explanation}</p>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                Detection Reason
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-ink-muted">
                {anomaly.detectionReason}
              </dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                Handling Decision
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-ink-muted">
                {anomaly.handlingDecision}
              </dd>
            </div>
            <div className="rounded-md border border-line bg-surface p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                Calculation Impact
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-ink-muted">
                {anomaly.calculationImpact}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-ink-faint">Source filings:</span>
              {anomaly.affectedFilingIds.length > 0 ? (
                anomaly.affectedFilingIds.map((fid) => (
                  <FilingIdChip key={fid} id={fid} onSelect={onSelectFiling} />
                ))
              ) : (
                <span className="text-xs italic text-ink-faint">Absent period(s)</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <VerificationLabel status={anomaly.verificationStatus} />
              <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
                {anomaly.id}
              </code>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
