import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Code2, Download, Search } from 'lucide-react';
import type {
  CompanyAnalysis,
  MonetaryUnit,
  NormalizedFiling,
  RecordResolutionStatus,
} from '../data';
import { formatInr } from '../data';
import { formatDisplayDate } from '../utils/format';
import { ResolutionBadge } from './ui/Badges';

const INITIAL_ROWS = 19;

export function FilingsExplorer({
  analysis,
  displayUnit,
  onSelectRawIndex,
  onDownload,
}: {
  analysis: CompanyAnalysis;
  displayUnit: MonetaryUnit;
  onSelectRawIndex: (rawIndex: number) => void;
  onDownload: () => void;
}) {
  const [query, setQuery] = useState('');
  const [formFilter, setFormFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RecordResolutionStatus>('all');
  const [expandedRows, setExpandedRows] = useState<Set<number>>(() => new Set());
  const [showAll, setShowAll] = useState(false);

  const formTypes = useMemo(() => {
    return [...new Set(analysis.normalizedFilings.map((f) => f.form))].sort();
  }, [analysis.normalizedFilings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return analysis.normalizedFilings.filter((f) => {
      if (formFilter !== 'all' && f.form !== formFilter) return false;
      if (statusFilter !== 'all' && f.resolutionStatus !== statusFilter) return false;
      if (!q) return true;
      const haystack = [
        f.id ?? '',
        f.form,
        f.rawFiledDate ?? '',
        f.normalizedFiledDate ?? '',
        f.reportedFy ?? '',
        JSON.stringify(f.raw),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [analysis.normalizedFilings, formFilter, statusFilter, query]);

  const visible = showAll ? filtered : filtered.slice(0, INITIAL_ROWS);

  const toggleRow = (idx: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <section id="explorer" className="scroll-mt-32 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink sm:text-lg">
            Original Filings Explorer
          </h2>
          <p className="text-xs text-ink-muted sm:text-sm">
            All {analysis.counts.rawRecords} source records in original dataset order — including
            duplicates and superseded revisions.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownload}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle sm:self-auto"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download Original JSON ({analysis.counts.rawRecords})
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, form, date, FY, director, lender…"
            aria-label="Search original filings"
            className="w-full rounded-md border border-line-strong bg-surface py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-navy focus:outline-none sm:text-sm"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            aria-label="Filter by form type"
            className="flex-1 rounded-md border border-line-strong bg-surface px-2.5 py-2 text-xs text-ink focus:border-navy focus:outline-none sm:flex-initial"
          >
            <option value="all">All forms ({formTypes.length})</option>
            {formTypes.map((ft) => (
              <option key={ft} value={ft}>
                {ft}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | RecordResolutionStatus)}
            aria-label="Filter by resolution status"
            className="flex-1 rounded-md border border-line-strong bg-surface px-2.5 py-2 text-xs text-ink focus:border-navy focus:outline-none sm:flex-initial"
          >
            <option value="all">All statuses</option>
            <option value="canonical">Primary</option>
            <option value="duplicate_dropped">Duplicate (excluded)</option>
            <option value="superseded_revision">Superseded</option>
            <option value="conflict_unresolved">Conflict</option>
            <option value="unknown_form">Unknown form</option>
            <option value="invalid_schema">Invalid</option>
          </select>
        </div>
      </div>

      {/* Responsive Table (scrolls inside wrapper, never page overflow) */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-left text-xs">
            <thead className="bg-subtle/70 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              <tr>
                <th className="w-10 px-3 py-2.5">
                  <span className="sr-only">Expand</span>
                </th>
                <th className="px-2 py-2.5">#</th>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Form</th>
                <th className="px-3 py-2.5">Filed Date</th>
                <th className="px-3 py-2.5">FY</th>
                <th className="px-3 py-2.5">Key Values</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">JSON</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((f) => {
                const isExpanded = expandedRows.has(f.rawIndex);
                const dateDiffers =
                  f.rawFiledDate &&
                  f.normalizedFiledDate &&
                  f.rawFiledDate !== f.normalizedFiledDate;
                return (
                  <Fragment key={f.rawIndex}>
                    <tr
                      className={`transition-colors hover:bg-subtle/40 ${
                        f.resolutionStatus === 'duplicate_dropped' ||
                        f.resolutionStatus === 'superseded_revision'
                          ? 'bg-subtle/25 text-ink-muted'
                          : ''
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => toggleRow(f.rawIndex)}
                          aria-expanded={isExpanded}
                          aria-label={`Toggle details for record ${f.rawIndex}`}
                          className="cursor-pointer rounded p-0.5 text-ink-faint hover:bg-subtle hover:text-ink"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </td>
                      <td className="px-2 py-2.5 font-mono text-[11px] text-ink-faint tabular-nums">
                        {f.rawIndex}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono font-medium text-navy">
                        {f.id ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-medium text-ink">
                        {f.form}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">
                        <div className="text-ink">
                          {formatDisplayDate(f.normalizedFiledDate)}
                        </div>
                        {dateDiffers && (
                          <div className="font-mono text-[10px] text-amber-ink">
                            raw: {f.rawFiledDate}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] tabular-nums">
                        {f.reportedFy ?? <span className="text-ink-faint">null</span>}
                      </td>
                      <td className="min-w-[200px] px-3 py-2.5 text-ink-muted">
                        {summarizeRecord(f, displayUnit)}
                      </td>
                      <td className="px-3 py-2.5">
                        <ResolutionBadge status={f.resolutionStatus} />
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectRawIndex(f.rawIndex)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted transition-colors hover:border-navy/40 hover:text-navy"
                        >
                          <Code2 className="h-3 w-3" aria-hidden="true" />
                          Inspect
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-subtle/40">
                        <td colSpan={9} className="px-4 py-3 sm:px-6">
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div className="space-y-1.5 text-xs">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                                Normalized Interpretation
                              </p>
                              <p className="text-ink-muted">
                                Raw date: <code className="font-mono">{f.rawFiledDate ?? 'null'}</code>{' '}
                                → Normalized:{' '}
                                <code className="font-mono">{f.normalizedFiledDate ?? 'null'}</code>{' '}
                                ({f.dateFormat})
                              </p>
                              <p className="text-ink-muted">
                                FY source: <code className="font-mono">{f.fySource}</code>
                                {f.effectiveFy ? ` (FY ${f.effectiveFy})` : ''}
                              </p>
                              {f.resolutionReason && (
                                <p className="rounded border border-amber-border bg-amber-soft/70 px-2.5 py-1.5 text-[11px] text-amber-ink">
                                  {f.resolutionReason}
                                </p>
                              )}
                              {f.validationErrors.length > 0 && (
                                <p className="rounded border border-rose-border bg-rose-soft px-2.5 py-1.5 text-[11px] text-rose-ink">
                                  {f.validationErrors.join('; ')}
                                </p>
                              )}
                            </div>
                            <div>
                              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                                Exact Source Record
                              </p>
                              <pre className="max-h-48 overflow-auto rounded-md border border-line bg-surface p-2.5 font-mono text-[11px] leading-relaxed text-ink">
                                {JSON.stringify(f.raw, null, 2)}
                              </pre>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-ink-faint">
            No filings match your search or filter criteria.
          </p>
        )}

        {filtered.length > INITIAL_ROWS && (
          <div className="border-t border-line bg-subtle/40 px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="cursor-pointer text-xs font-medium text-navy hover:underline"
            >
              {showAll ? 'Show first 19 records' : `Show all ${filtered.length} records`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function summarizeRecord(f: NormalizedFiling, displayUnit: MonetaryUnit): string {
  const raw = f.raw;
  if (f.form === 'Accounts' && f.normalizedFinancials) {
    const fin = f.normalizedFinancials;
    return `${formatInr(fin.revenueInr, displayUnit)} rev · ${formatInr(fin.profitInr, displayUnit)} prof (raw: ${fin.reportedRevenue}/${fin.reportedProfit} ${fin.reportedUnit}${fin.note ? `, ${fin.note}` : ''})`;
  }
  if (f.form === 'Annual return' && typeof raw.shareholders === 'number') {
    return `${raw.shareholders} shareholders`;
  }
  if (f.form === 'Incorporation' && Array.isArray(raw.directors)) {
    const cap = typeof raw.capital_inr === 'number' ? formatInr(raw.capital_inr, displayUnit) : '';
    return `Directors: ${raw.directors.join(', ')}${cap ? ` · Cap ${cap}` : ''}`;
  }
  if (f.form === 'Share allotment' && typeof raw.shares === 'number' && typeof raw.raised_inr === 'number') {
    return `${raw.shares.toLocaleString('en-IN')} shares · ${formatInr(raw.raised_inr, displayUnit)} raised`;
  }
  if ((f.form === 'Loan registered' || f.form === 'Loan repaid') && typeof raw.amount_inr === 'number') {
    return `${String(raw.lender ?? '')} · ${formatInr(raw.amount_inr, displayUnit)}`;
  }
  if ((f.form === 'Director left' || f.form === 'Director joined') && typeof raw.name === 'string') {
    return raw.name;
  }
  return Object.keys(raw)
    .filter((k) => !['id', 'form', 'filed', 'financial_year'].includes(k))
    .map((k) => `${k}: ${String(raw[k])}`)
    .join(', ') || 'No additional fields';
}
