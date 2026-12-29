import { Calendar, Download, FileStack, ShieldAlert, ShieldCheck, Upload } from 'lucide-react';
import type { CompanyAnalysis } from '../data';
import { formatDisplayDate } from '../utils/format';

export type NavSectionId =
  | 'overview'
  | 'financials'
  | 'timeline'
  | 'anomalies'
  | 'governance'
  | 'explorer';

const NAV_ITEMS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'financials', label: 'Financials' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'anomalies', label: 'Data Quality' },
  { id: 'governance', label: 'Governance & Debt' },
  { id: 'explorer', label: 'Original Filings' },
];

export function Header({
  analysis,
  activeSection,
  onDownload,
  onOpenUpload,
  downloadNotice,
}: {
  analysis: CompanyAnalysis;
  activeSection: NavSectionId;
  onDownload: () => void;
  onOpenUpload?: () => void;
  downloadNotice: string | null;
}) {
  const firstFy = analysis.financialYears[0]?.fy;
  const lastFy = analysis.financialYears[analysis.financialYears.length - 1]?.fy;
  const incDate = analysis.governance.incorporation?.date ?? null;
  const hasErrors = analysis.counts.dataErrors > 0 || analysis.counts.warnings > 0;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top brand + action row */}
        <div className="flex items-center justify-between gap-2.5 py-2.5 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-navy text-xs font-bold tracking-tight text-white"
              aria-hidden="true"
            >
              FS
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  className="truncate text-sm font-semibold tracking-tight text-ink sm:text-lg"
                  title={analysis.metadata.company ?? undefined}
                >
                  {analysis.metadata.company ?? 'Company Filing Intelligence'}
                </h1>
                {analysis.metadata.note && (
                  <span
                    className="hidden shrink-0 items-center rounded border border-line bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-muted sm:inline-flex"
                    title={analysis.metadata.note}
                  >
                    Fictional dataset
                  </span>
                )}
              </div>
              <div className="mt-0.5 hidden flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-faint sm:flex">
                {incDate && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    Inc. {formatDisplayDate(incDate)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <FileStack className="h-3 w-3" aria-hidden="true" />
                  {analysis.counts.rawRecords} filings ({analysis.counts.uniqueFilingIds} unique IDs)
                </span>
                {firstFy && lastFy && (
                  <span className="tabular-nums">
                    FY {firstFy} – {lastFy}
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    hasErrors ? 'text-amber-ink' : 'text-teal'
                  }`}
                >
                  {hasErrors ? (
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  )}
                  {hasErrors
                    ? `${analysis.counts.dataErrors} errors · ${analysis.counts.warnings} warnings`
                    : 'Checks passed'}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-faint sm:hidden tabular-nums">
                <span>{analysis.counts.rawRecords} filings</span>
                <span>·</span>
                <span className={hasErrors ? 'font-medium text-amber-ink' : 'font-medium text-teal'}>
                  {hasErrors ? `${analysis.counts.dataErrors}E / ${analysis.counts.warnings}W` : 'OK'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {downloadNotice && (
              <span className="hidden text-xs font-medium text-teal sm:inline" role="status">
                {downloadNotice}
              </span>
            )}
            {onOpenUpload && (
              <button
                type="button"
                onClick={onOpenUpload}
                aria-label="Upload custom JSON"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:px-3 sm:py-2 sm:text-sm"
              >
                <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">Upload JSON</span>
              </button>
            )}
            <button
              type="button"
              onClick={onDownload}
              aria-label="Download Original JSON"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-navy px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-navy-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:px-3 sm:py-2 sm:text-sm"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Download Original JSON</span>
              <span className="sm:hidden">JSON</span>
            </button>
          </div>
        </div>

        {/* Section navigation strip */}
        <nav
          aria-label="Report sections"
          className="-mb-px flex gap-1 overflow-x-auto pb-0 pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`whitespace-nowrap border-b-2 px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isActive
                    ? 'border-navy text-navy'
                    : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                {item.label}
                {item.id === 'anomalies' && analysis.counts.dataErrors > 0 && (
                  <span className="ml-1.5 inline-flex rounded bg-rose-soft px-1.5 py-0.5 text-[10px] font-semibold text-rose-ink tabular-nums">
                    {analysis.counts.dataErrors + analysis.counts.warnings}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
