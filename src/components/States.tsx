import { AlertTriangle, CheckCircle2, FileJson, FolderOpen, Loader2, RotateCcw, Upload } from 'lucide-react';
import type { AnomalyRecord } from '../data';

export function LoadingState() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-canvas px-4"
      role="status"
      aria-live="polite"
    >
      <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-navy" aria-hidden="true" />
        <h1 className="mt-4 text-base font-semibold text-ink">Analyzing company filings</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Validating schemas, normalizing INR units, and auditing chronology…
        </p>
      </div>
    </div>
  );
}

export function EmptyCompanyState({
  companyName,
  onDownload,
  onUploadJson,
  onResetSample,
}: {
  companyName: string | null;
  onDownload?: () => void;
  onUploadJson?: () => void;
  onResetSample?: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-lg border border-line bg-surface p-8 text-center">
        <FolderOpen className="mx-auto h-8 w-8 text-ink-faint" aria-hidden="true" />
        <h1 className="mt-4 break-words text-lg font-semibold text-ink">
          {companyName ?? 'Company'} has no filing records
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          The uploaded dataset contains an empty filings list. No financial metrics, timeline
          events, or anomaly findings can be generated yet.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {onUploadJson && (
            <button
              type="button"
              onClick={onUploadJson}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-navy px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-hover"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Try Another JSON
            </button>
          )}
          {onResetSample && (
            <button
              type="button"
              onClick={onResetSample}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset to Sample
            </button>
          )}
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle"
            >
              <FileJson className="h-4 w-4" aria-hidden="true" />
              Download Original JSON
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function InvalidJsonState({
  anomalies,
  onDownload,
  onUploadJson,
  onResetSample,
}: {
  anomalies: AnomalyRecord[];
  onDownload?: () => void;
  onUploadJson?: () => void;
  onResetSample?: () => void;
}) {
  const first = anomalies[0];
  return (
    <div className="mx-auto max-w-2xl px-4 py-16" role="alert">
      <div className="rounded-lg border border-rose-border bg-surface p-8">
        <div className="flex items-start gap-3">
          <div className="rounded-md bg-rose-soft p-2 text-rose-accent">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-semibold text-ink">
              {first?.title ?? 'Unable to parse filing dataset'}
            </h1>
            <p className="mt-2 break-words text-sm text-ink-muted">
              {first?.explanation ??
                'The supplied JSON input did not pass envelope validation and could not be rendered.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {onUploadJson && (
                <button
                  type="button"
                  onClick={onUploadJson}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-navy px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-hover"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Try Another JSON
                </button>
              )}
              {onResetSample && (
                <button
                  type="button"
                  onClick={onResetSample}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset to Sample
                </button>
              )}
              {onDownload && (
                <button
                  type="button"
                  onClick={onDownload}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-subtle"
                >
                  <FileJson className="h-4 w-4" aria-hidden="true" />
                  Download Raw Input
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ValidationWarningBanner({
  dataErrors,
  warnings,
  onJumpToAnomalies,
}: {
  dataErrors: number;
  warnings: number;
  onJumpToAnomalies: () => void;
}) {
  if (dataErrors === 0 && warnings === 0) return null;
  const hasCritical = dataErrors > 0;
  return (
    <div
      className={`flex flex-col gap-3 rounded-lg border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
        hasCritical
          ? 'border-amber-border bg-amber-soft/70 text-amber-ink'
          : 'border-line bg-subtle text-ink-muted'
      }`}
    >
      <div className="flex items-start gap-2.5 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold text-ink">Data quality review recommended:</span>{' '}
          Detected <span className="font-medium tabular-nums">{dataErrors}</span> data{' '}
          {dataErrors === 1 ? 'error' : 'errors'} and{' '}
          <span className="font-medium tabular-nums">{warnings}</span>{' '}
          {warnings === 1 ? 'warning' : 'warnings'} in the source filings. Raw values have not been
          silently corrected.
        </p>
      </div>
      <button
        type="button"
        onClick={onJumpToAnomalies}
        className="shrink-0 self-start rounded-md border border-amber-border bg-surface px-3 py-1.5 text-xs font-medium text-amber-ink transition-colors hover:bg-amber-soft sm:self-center"
      >
        Review issues
      </button>
    </div>
  );
}

export function NoAnomalyState({ filterActive }: { filterActive: boolean }) {
  return (
    <div className="rounded-lg border border-line bg-subtle/50 px-6 py-10 text-center">
      <CheckCircle2 className="mx-auto h-6 w-6 text-teal" aria-hidden="true" />
      <p className="mt-2 text-sm font-medium text-ink">
        {filterActive ? 'No findings match the current filter' : 'No data-quality anomalies detected'}
      </p>
      <p className="mt-1 text-xs text-ink-muted">
        {filterActive
          ? 'Try switching tabs or clearing your filter to view all observations.'
          : 'All validated records passed schema, chronology, duplicate, and unit checks.'}
      </p>
    </div>
  );
}
