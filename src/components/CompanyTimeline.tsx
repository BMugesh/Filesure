import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  HelpCircle,
  PieChart,
  Users,
} from 'lucide-react';
import type { CompanyAnalysis, MonetaryUnit, TimelineEvent } from '../data';
import { formatInr } from '../data';
import { formatDisplayDate } from '../utils/format';
import { FilingIdChip } from './ui/Badges';

type TimelineMode = 'by_year' | 'chronological';
type TimelineFilter = 'all' | 'financials' | 'governance' | 'issues';

function EventIcon({ type }: { type: TimelineEvent['type'] }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (type) {
    case 'incorporation':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'accounts':
      return <FileSpreadsheet className={cls} aria-hidden="true" />;
    case 'annual_return':
      return <ClipboardList className={cls} aria-hidden="true" />;
    case 'share_allotment':
      return <PieChart className={cls} aria-hidden="true" />;
    case 'loan':
      return <Banknote className={cls} aria-hidden="true" />;
    case 'director':
      return <Users className={cls} aria-hidden="true" />;
    default:
      return <HelpCircle className={cls} aria-hidden="true" />;
  }
}

const INITIAL_EVENT_LIMIT = 12;

export function CompanyTimeline({
  analysis,
  displayUnit,
  onSelectFiling,
}: {
  analysis: CompanyAnalysis;
  displayUnit: MonetaryUnit;
  onSelectFiling: (id: string) => void;
}) {
  const [mode, setMode] = useState<TimelineMode>('by_year');
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [expandedFys, setExpandedFys] = useState<Set<string>>(
    () => new Set(['2019-20', '2020-21', '2021-22', '2023-24', '2024-25']),
  );
  const [showAllEvents, setShowAllEvents] = useState(false);

  const toggleFy = (fy: string) => {
    setExpandedFys((prev) => {
      const next = new Set(prev);
      if (next.has(fy)) next.delete(fy);
      else next.add(fy);
      return next;
    });
  };

  const filteredEvents = useMemo(() => {
    return analysis.timeline.filter((evt) => {
      if (filter === 'all') return true;
      if (filter === 'financials') {
        return evt.type === 'accounts' || evt.type === 'annual_return';
      }
      if (filter === 'governance') {
        return (
          evt.type === 'incorporation' ||
          evt.type === 'director' ||
          evt.type === 'share_allotment' ||
          evt.type === 'loan'
        );
      }
      return (
        evt.anomalyIds.length > 0 ||
        evt.statusBadge === 'conflict' ||
        evt.statusBadge === 'duplicate' ||
        evt.statusBadge === 'superseded' ||
        evt.statusBadge === 'warning' ||
        evt.statusBadge === 'invalid'
      );
    });
  }, [analysis.timeline, filter]);

  const visibleChronological = showAllEvents
    ? filteredEvents
    : filteredEvents.slice(0, INITIAL_EVENT_LIMIT);

  return (
    <section id="timeline" className="scroll-mt-32 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink sm:text-lg">Company Story & Timeline</h2>
          <p className="text-xs text-ink-muted sm:text-sm">
            Explore Tarangini&apos;s evolution year by year or view all {analysis.timeline.length}{' '}
            filings sorted by actual filing date.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-md border border-line bg-surface p-0.5"
            role="group"
            aria-label="Timeline view mode"
          >
            <button
              type="button"
              onClick={() => setMode('by_year')}
              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === 'by_year' ? 'bg-navy text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              By Financial Year
            </button>
            <button
              type="button"
              onClick={() => setMode('chronological')}
              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                mode === 'chronological' ? 'bg-navy text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              By Filing Date
            </button>
          </div>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: 'all', label: 'All events' },
            { id: 'financials', label: 'Financials & returns' },
            { id: 'governance', label: 'Governance & debt' },
            { id: 'issues', label: 'Flagged / revised' },
          ] as Array<{ id: TimelineFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              filter === tab.id
                ? 'border-navy bg-navy-soft text-navy'
                : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === 'by_year' ? (
        <div className="space-y-2.5">
          {analysis.financialYears.map((fyRow) => {
            const narrative = analysis.yearNarratives.find((n) => n.fy === fyRow.fy);
            const events = filteredEvents.filter((e) => e.fy === fyRow.fy);
            const isExpanded = expandedFys.has(fyRow.fy);
            const isMissing = fyRow.status === 'missing_accounts';
            const hasFlag =
              fyRow.suspectedUnitHypothesis !== null ||
              fyRow.status === 'conflict_excluded' ||
              events.some((e) => e.statusBadge === 'conflict');

            return (
              <div
                key={fyRow.fy}
                className={`overflow-hidden rounded-lg border bg-surface transition-colors ${
                  isMissing
                    ? 'border-dashed border-line-strong bg-missing-hatch'
                    : hasFlag
                      ? 'border-amber-border'
                      : 'border-line'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFy(fyRow.fy)}
                  aria-expanded={isExpanded}
                  className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-subtle/40 sm:items-center sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                    {isExpanded ? (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint sm:mt-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint sm:mt-0" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-navy sm:text-sm tabular-nums">
                          FY {fyRow.fy}
                        </span>
                        <span className="truncate text-sm font-medium text-ink">
                          {narrative?.headline ?? ''}
                        </span>
                        {isMissing && (
                          <span className="rounded border border-line-strong bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                            Missing Accounts
                          </span>
                        )}
                        {fyRow.suspectedUnitHypothesis && (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-border bg-amber-soft px-1.5 py-0.5 text-[10px] font-medium text-amber-ink">
                            <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                            Unit review
                          </span>
                        )}
                        {fyRow.accounts?.isRevised && (
                          <span className="rounded border border-amber-border bg-amber-soft px-1.5 py-0.5 text-[10px] font-medium text-amber-ink">
                            Revised
                          </span>
                        )}
                      </div>
                      {!isExpanded && narrative && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-ink-faint">
                          {narrative.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  {fyRow.accounts && (
                    <div className="hidden shrink-0 text-right tabular-nums sm:block">
                      <div className="text-sm font-semibold text-ink">
                        {formatInr(fyRow.accounts.revenueInr, displayUnit)}
                      </div>
                      <div
                        className={`text-xs font-medium ${
                          fyRow.accounts.profitInr < 0 ? 'text-rose-ink' : 'text-teal'
                        }`}
                      >
                        {formatInr(fyRow.accounts.profitInr, displayUnit)} profit
                      </div>
                    </div>
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-line bg-surface px-4 py-4 sm:px-5">
                    {narrative && (
                      <p className="text-sm leading-relaxed text-ink-muted">{narrative.summary}</p>
                    )}

                    {narrative && narrative.highlights.length > 0 && (
                      <ul className="mt-2.5 space-y-1 text-xs text-ink-muted">
                        {narrative.highlights.map((h, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-navy/60" aria-hidden="true">
                              •
                            </span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {events.length > 0 ? (
                      <div className="mt-4 divide-y divide-line rounded-md border border-line">
                        {events.map((evt) => (
                          <EventRow
                            key={evt.id}
                            event={evt}
                            onSelectFiling={onSelectFiling}
                            showFySource
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs italic text-ink-faint">
                        No filings match the active filter for FY {fyRow.fy}.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <div className="divide-y divide-line">
            {visibleChronological.map((evt) => (
              <EventRow
                key={evt.id}
                event={evt}
                onSelectFiling={onSelectFiling}
                showFySource
              />
            ))}
          </div>
          {filteredEvents.length > INITIAL_EVENT_LIMIT && (
            <div className="border-t border-line bg-subtle/50 px-4 py-2.5 text-center">
              <button
                type="button"
                onClick={() => setShowAllEvents((v) => !v)}
                className="cursor-pointer text-xs font-medium text-navy hover:underline"
              >
                {showAllEvents
                  ? 'Show fewer events'
                  : `Show all ${filteredEvents.length} chronological events`}
              </button>
            </div>
          )}
          {filteredEvents.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-ink-faint">
              No timeline events match the selected filter.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function EventRow({
  event,
  onSelectFiling,
  showFySource,
}: {
  event: TimelineEvent;
  onSelectFiling: (id: string) => void;
  showFySource?: boolean;
}) {
  const badgeStyles: Record<TimelineEvent['statusBadge'], string | null> = {
    canonical: null,
    revised: 'bg-amber-soft text-amber-ink border-amber-border',
    superseded: 'bg-subtle text-ink-muted border-line-strong',
    duplicate: 'bg-subtle text-ink-muted border-line-strong',
    conflict: 'bg-rose-soft text-rose-ink border-rose-border',
    warning: 'bg-amber-soft/70 text-amber-ink border-amber-border',
    invalid: 'bg-rose-soft text-rose-ink border-rose-border',
    unknown: 'bg-subtle text-ink-muted border-line',
  };
  const badgeLabel: Record<TimelineEvent['statusBadge'], string> = {
    canonical: '',
    revised: 'Revised',
    superseded: 'Superseded',
    duplicate: 'Duplicate',
    conflict: 'Date conflict',
    warning: 'Flagged',
    invalid: 'Invalid',
    unknown: 'Unknown form',
  };
  const style = badgeStyles[event.statusBadge];

  return (
    <div className="flex flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-start sm:justify-between sm:text-sm">
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <div className="mt-0.5 rounded bg-subtle p-1.5 text-ink-muted">
          <EventIcon type={event.type} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-ink">{event.title}</span>
            {style && (
              <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${style}`}>
                {badgeLabel[event.statusBadge]}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{event.description}</p>
          {showFySource && event.fy && event.fySource === 'derived_from_filed_date' && (
            <p className="mt-1 text-[11px] text-ink-faint">
              Chronologically falls within FY {event.fy} (raw filing has{' '}
              <code className="font-mono">financial_year: null</code>)
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 pl-9 sm:flex-col sm:items-end sm:pl-0">
        <span className="font-mono text-[11px] text-ink-faint tabular-nums">
          {formatDisplayDate(event.date)}
        </span>
        {event.sourceFilingId && (
          <FilingIdChip id={event.sourceFilingId} onSelect={onSelectFiling} />
        )}
      </div>
    </div>
  );
}
