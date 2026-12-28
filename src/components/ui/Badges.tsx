import { FileText } from 'lucide-react';
import type {
  AnomalyCategory,
  AnomalySeverity,
  RecordResolutionStatus,
  VerificationStatus,
} from '../../data';

export function SeverityBadge({ severity }: { severity: AnomalySeverity }) {
  const styles: Record<AnomalySeverity, string> = {
    critical: 'bg-rose-soft text-rose-ink border-rose-border',
    high: 'bg-amber-soft text-amber-ink border-amber-border',
    medium: 'bg-amber-soft/60 text-amber-ink border-amber-border/80',
    low: 'bg-subtle text-ink-muted border-line',
    info: 'bg-subtle text-ink-faint border-line',
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}

export function CategoryBadge({ category }: { category: AnomalyCategory }) {
  const config: Record<AnomalyCategory, { label: string; className: string }> = {
    data_error: {
      label: 'Data Error',
      className: 'bg-rose-soft text-rose-ink border-rose-border',
    },
    warning: {
      label: 'Warning',
      className: 'bg-amber-soft text-amber-ink border-amber-border',
    },
    business_observation: {
      label: 'Business Observation',
      className: 'bg-navy-soft text-navy border-navy/20',
    },
  };
  const item = config[category];
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${item.className}`}
    >
      {item.label}
    </span>
  );
}

export function ResolutionBadge({ status }: { status: RecordResolutionStatus }) {
  const config: Record<RecordResolutionStatus, { label: string; className: string }> = {
    canonical: {
      label: 'Primary',
      className: 'bg-teal-soft text-teal border-teal/20',
    },
    duplicate_dropped: {
      label: 'Duplicate (excluded)',
      className: 'bg-subtle text-ink-muted border-line-strong',
    },
    superseded_revision: {
      label: 'Superseded',
      className: 'bg-amber-soft text-amber-ink border-amber-border',
    },
    conflict_unresolved: {
      label: 'Conflict',
      className: 'bg-rose-soft text-rose-ink border-rose-border',
    },
    invalid_schema: {
      label: 'Invalid',
      className: 'bg-rose-soft text-rose-ink border-rose-border',
    },
    unknown_form: {
      label: 'Unknown form',
      className: 'bg-subtle text-ink-muted border-line',
    },
  };
  const item = config[status];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-medium ${item.className}`}
    >
      {item.label}
    </span>
  );
}

export function VerificationLabel({ status }: { status: VerificationStatus }) {
  const labels: Record<VerificationStatus, string> = {
    verified_from_source: 'Verified from source',
    normalized_deterministically: 'Normalized deterministically',
    unverified_requires_review: 'Unverified — review required',
    observation: 'Analytical observation',
  };
  return <span className="text-xs text-ink-faint">{labels[status]}</span>;
}

export function FilingIdChip({
  id,
  onSelect,
  title,
}: {
  id: string;
  onSelect: (filingId: string) => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      title={title ?? `Inspect source filing ${id}`}
      className="inline-flex cursor-pointer items-center gap-1 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-navy transition-colors hover:border-navy/40 hover:bg-navy-soft focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy"
    >
      <FileText className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
      {id}
    </button>
  );
}
