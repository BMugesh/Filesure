import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { AnomalyRecord, NormalizedFiling } from '../data';
import { formatDisplayDate } from '../utils/format';
import { ResolutionBadge, SeverityBadge } from './ui/Badges';

export function SourceDrawer({
  records,
  anomalies,
  onClose,
}: {
  records: NormalizedFiling[] | null;
  anomalies: AnomalyRecord[];
  onClose: () => void;
}) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!records) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [records, onClose]);

  if (!records || records.length === 0) return null;

  const titleId = records[0]?.id ?? `Record #${records[0]?.rawIndex}`;
  const linkedAnomalies = anomalies.filter((a) =>
    records.some(
      (r) =>
        a.rawIndices.includes(r.rawIndex) ||
        (r.id !== null && a.affectedFilingIds.includes(r.id)),
    ),
  );

  const handleCopy = async (raw: Readonly<Record<string, unknown>>, idx: number) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(raw, null, 2));
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-ink/35 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full flex-col rounded-t-xl border-t border-line bg-surface shadow-xl sm:max-h-none sm:max-w-lg sm:rounded-none sm:border-l sm:border-t-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Source Record Provenance
            </p>
            <h2 id="source-drawer-title" className="mt-0.5 font-mono text-base font-semibold text-ink">
              {titleId}
              {records.length > 1 && (
                <span className="ml-2 rounded bg-subtle px-2 py-0.5 font-sans text-xs font-medium text-ink-muted">
                  {records.length} raw entries
                </span>
              )}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close source drawer"
            className="cursor-pointer rounded-md p-1.5 text-ink-faint transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {records.map((rec) => (
            <div key={rec.rawIndex} className="space-y-2.5 rounded-lg border border-line bg-subtle/30 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-medium text-ink-faint">
                    raw[{rec.rawIndex}]
                  </span>
                  <span className="text-xs font-semibold text-ink">{rec.form}</span>
                  <ResolutionBadge status={rec.resolutionStatus} />
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(rec.raw, rec.rawIndex)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink"
                >
                  {copiedIdx === rec.rawIndex ? (
                    <>
                      <Check className="h-3 w-3 text-teal" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy JSON
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-ink-faint">Filed (normalized):</span>{' '}
                  <span className="font-medium text-ink tabular-nums">
                    {formatDisplayDate(rec.normalizedFiledDate)}
                  </span>
                </div>
                <div>
                  <span className="text-ink-faint">Raw date:</span>{' '}
                  <code className="font-mono text-[11px] text-ink">{rec.rawFiledDate ?? 'null'}</code>
                </div>
              </div>

              {rec.resolutionReason && (
                <p className="rounded border border-amber-border bg-amber-soft/70 px-2.5 py-1.5 text-[11px] text-amber-ink">
                  {rec.resolutionReason}
                </p>
              )}

              <pre className="overflow-x-auto rounded-md border border-line bg-surface p-3 font-mono text-[11px] leading-relaxed text-ink">
                {JSON.stringify(rec.raw, null, 2)}
              </pre>
            </div>
          ))}

          {linkedAnomalies.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                Linked Findings ({linkedAnomalies.length})
              </h3>
              <ul className="space-y-2">
                {linkedAnomalies.map((a) => (
                  <li key={a.id} className="rounded-md border border-line bg-surface p-3 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SeverityBadge severity={a.severity} />
                      <span className="font-medium text-ink">{a.title}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                      {a.handlingDecision}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
