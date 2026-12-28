import { diffDaysIso } from './dates';
import type { AnomalyRecord, NormalizedFiling, RevisionDelta } from './types';

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

function semanticSignature(filing: NormalizedFiling): string {
  const clone: Record<string, unknown> = { ...filing.raw };
  // Compare normalized date when both parse cleanly so "29/10/2019" === "2019-10-29"
  if (filing.normalizedFiledDate !== null) {
    clone.filed = filing.normalizedFiledDate;
  }
  return stableStringify(clone);
}

export interface DedupeResult {
  filings: NormalizedFiling[];
  anomalies: AnomalyRecord[];
  revisionDeltasByCanonicalIndex: Map<number, RevisionDelta>;
  supersededIdsByCanonicalIndex: Map<number, string[]>;
  duplicateIndicesByCanonicalIndex: Map<number, number[]>;
  conflictingRawIndicesByFy: Map<string, number[]>;
}

export function resolveDuplicatesAndRevisions(
  inputFilings: NormalizedFiling[],
): DedupeResult {
  const filings: NormalizedFiling[] = inputFilings.map((f) => ({ ...f }));
  const anomalies: AnomalyRecord[] = [];
  const revisionDeltasByCanonicalIndex = new Map<number, RevisionDelta>();
  const supersededIdsByCanonicalIndex = new Map<number, string[]>();
  const duplicateIndicesByCanonicalIndex = new Map<number, number[]>();
  const conflictingRawIndicesByFy = new Map<string, number[]>();

  // Step 1: Group valid records by filing ID
  const byId = new Map<string, NormalizedFiling[]>();
  for (const filing of filings) {
    if (filing.resolutionStatus === 'invalid_schema' || !filing.id) {
      continue;
    }
    const group = byId.get(filing.id) ?? [];
    group.push(filing);
    byId.set(filing.id, group);
  }

  for (const [id, group] of byId.entries()) {
    if (group.length < 2) continue;

    const signatures = new Set(group.map(semanticSignature));
    const rawIndices = group.map((g) => g.rawIndex);
    const fys = [...new Set(group.map((g) => g.effectiveFy).filter((x): x is string => x !== null))];

    if (signatures.size === 1) {
      // Exact semantic duplicate — prefer ISO format, then lowest rawIndex
      const sorted = [...group].sort((a, b) => {
        const aIso = a.dateFormat === 'iso' ? 0 : 1;
        const bIso = b.dateFormat === 'iso' ? 0 : 1;
        if (aIso !== bIso) return aIso - bIso;
        return a.rawIndex - b.rawIndex;
      });
      const winner = sorted[0]!;
      const losers = sorted.slice(1);
      const winnerEntry = filings[winner.rawIndex]!;
      winnerEntry.canonicalRepresentativeIndex = winner.rawIndex;
      const dupeIndices: number[] = [];

      for (const loser of losers) {
        const loserEntry = filings[loser.rawIndex]!;
        loserEntry.resolutionStatus = 'duplicate_dropped';
        loserEntry.canonicalRepresentativeIndex = winner.rawIndex;
        loserEntry.resolutionReason = `Exact semantic duplicate of raw index ${winner.rawIndex} (${winner.id}); ISO-formatted record retained.`;
        dupeIndices.push(loser.rawIndex);
      }
      duplicateIndicesByCanonicalIndex.set(winner.rawIndex, dupeIndices);

      const dateFormats = group.map((g) => `${g.rawFiledDate ?? 'unknown'} (${g.dateFormat})`).join(' vs ');
      anomalies.push({
        id: `anom-duplicate_exact_id-${id}`,
        ruleCode: 'duplicate_exact_id',
        category: 'data_error',
        severity: 'medium',
        title: `Duplicate filing record: ${id}`,
        explanation: `Filing ID ${id} appears ${group.length} times with identical semantic content (${dateFormats}). Counted once for analysis while both original records remain preserved in the explorer and JSON export.`,
        detectionReason: `Multiple records share id="${id}" and produce identical normalized semantic payload.`,
        handlingDecision: `Retained raw index ${winner.rawIndex} (format: ${winner.dateFormat}) as canonical representative; marked raw index(es) [${dupeIndices.join(', ')}] as duplicate_dropped.`,
        affectsCalculations: true,
        calculationImpact: 'Prevents double-counting in filing totals, timeline events, and financial tables.',
        verificationStatus: 'normalized_deterministically',
        affectedFilingIds: [id],
        rawIndices: rawIndices,
        financialYears: fys,
        evidence: {
          occurrenceCount: group.length,
          canonicalRawIndex: winner.rawIndex,
          droppedRawIndices: dupeIndices.join(', '),
          rawDatesSeen: group.map((g) => g.rawFiledDate ?? '').join(' | '),
          normalizedDate: winner.normalizedFiledDate,
        },
      });
    } else {
      // Conflicting records sharing the same ID — NEVER silently drop or pick one
      for (const item of group) {
        const entry = filings[item.rawIndex]!;
        entry.resolutionStatus = 'conflict_unresolved';
        entry.canonicalRepresentativeIndex = null;
        entry.resolutionReason = `Conflicting records share filing ID ${id}; manual review required.`;
        if (entry.form === 'Accounts' && entry.reportedFy) {
          const list = conflictingRawIndicesByFy.get(entry.reportedFy) ?? [];
          list.push(entry.rawIndex);
          conflictingRawIndicesByFy.set(entry.reportedFy, list);
        }
      }

      anomalies.push({
        id: `anom-duplicate_conflicting_id-${id}`,
        ruleCode: 'duplicate_conflicting_id',
        category: 'data_error',
        severity: 'critical',
        title: `Conflicting records share filing ID: ${id}`,
        explanation: `${group.length} records share filing ID ${id} but contain different field values. Neither record was silently dropped; both are excluded from canonical financial calculations pending review.`,
        detectionReason: `Multiple records share id="${id}" with ${signatures.size} distinct semantic payloads.`,
        handlingDecision: 'Marked all conflicting records as conflict_unresolved and excluded them from canonical metrics.',
        affectsCalculations: true,
        calculationImpact: 'Affected record(s) excluded from canonical calculations until conflict is manually resolved.',
        verificationStatus: 'unverified_requires_review',
        affectedFilingIds: [id],
        rawIndices,
        financialYears: fys,
        evidence: {
          occurrenceCount: group.length,
          distinctPayloads: signatures.size,
        },
      });
    }
  }

  // Step 2: Resolve Accounts revisions per financial year
  // Rule: NEVER blindly assume the latest filing wins without explicit revision evidence.
  const accountsByFy = new Map<string, NormalizedFiling[]>();
  for (const filing of filings) {
    if (
      filing.form === 'Accounts' &&
      filing.resolutionStatus === 'canonical' &&
      filing.isReportedFyValid &&
      filing.reportedFy &&
      filing.normalizedFinancials
    ) {
      const list = accountsByFy.get(filing.reportedFy) ?? [];
      list.push(filing);
      accountsByFy.set(filing.reportedFy, list);
    }
  }

  for (const [fy, group] of accountsByFy.entries()) {
    if (group.length < 2) continue;

    const sorted = [...group].sort((a, b) => {
      const da = a.normalizedFiledDate ?? '';
      const db = b.normalizedFiledDate ?? '';
      if (da !== db) return da.localeCompare(db);
      return a.rawIndex - b.rawIndex;
    });

    const revisedEntries = sorted.filter((item) => item.normalizedFinancials?.isRevised === true);
    const hasRevisionEvidence = revisedEntries.length > 0;

    if (hasRevisionEvidence) {
      // Pick the latest-dated explicitly Revised filing if its date is unambiguously latest
      const latestRevised = revisedEntries[revisedEntries.length - 1]!;
      const latestOverall = sorted[sorted.length - 1]!;
      const sameDateConflict = revisedEntries.some(
        (r) =>
          r.rawIndex !== latestRevised.rawIndex &&
          r.normalizedFiledDate === latestRevised.normalizedFiledDate,
      );
      const unrevisedAfterRevised =
        latestOverall.rawIndex !== latestRevised.rawIndex &&
        latestOverall.normalizedFiledDate !== null &&
        latestRevised.normalizedFiledDate !== null &&
        latestOverall.normalizedFiledDate > latestRevised.normalizedFiledDate;

      if (!sameDateConflict && !unrevisedAfterRevised) {
        const previousEntries = sorted.filter((item) => item.rawIndex !== latestRevised.rawIndex);
        const immediatePrev = previousEntries[previousEntries.length - 1]!;
        const winnerEntry = filings[latestRevised.rawIndex]!;
        winnerEntry.canonicalRepresentativeIndex = latestRevised.rawIndex;

        const supersededIds: string[] = [];
        for (const prev of previousEntries) {
          const prevEntry = filings[prev.rawIndex]!;
          prevEntry.resolutionStatus = 'superseded_revision';
          prevEntry.canonicalRepresentativeIndex = latestRevised.rawIndex;
          prevEntry.resolutionReason = `Superseded by revised Accounts filing ${latestRevised.id ?? `idx ${latestRevised.rawIndex}`} (note: "${latestRevised.normalizedFinancials?.note ?? 'Revised'}").`;
          if (prev.id) supersededIds.push(prev.id);
        }
        supersededIdsByCanonicalIndex.set(latestRevised.rawIndex, supersededIds);

        const prevFin = immediatePrev.normalizedFinancials!;
        const revFin = latestRevised.normalizedFinancials!;
        const revDiff = revFin.revenueInr - prevFin.revenueInr;
        const profDiff = revFin.profitInr - prevFin.profitInr;
        const prevMargin =
          prevFin.revenueInr !== 0 ? (prevFin.profitInr / prevFin.revenueInr) * 100 : null;
        const revMargin =
          revFin.revenueInr !== 0 ? (revFin.profitInr / revFin.revenueInr) * 100 : null;
        const marginDiffPp =
          prevMargin !== null && revMargin !== null ? revMargin - prevMargin : null;

        const delta: RevisionDelta = {
          previousFilingId: immediatePrev.id ?? `idx-${immediatePrev.rawIndex}`,
          previousRawIndex: immediatePrev.rawIndex,
          previousFiledDate: immediatePrev.normalizedFiledDate,
          revisedFiledDate: latestRevised.normalizedFiledDate,
          daysBetweenFilings: diffDaysIso(
            immediatePrev.normalizedFiledDate,
            latestRevised.normalizedFiledDate,
          ),
          previousRevenueInr: prevFin.revenueInr,
          previousProfitInr: prevFin.profitInr,
          revenueDiffInr: revDiff,
          revenueDiffPct:
            prevFin.revenueInr !== 0 ? (revDiff / Math.abs(prevFin.revenueInr)) * 100 : null,
          profitDiffInr: profDiff,
          profitDiffPct:
            prevFin.profitInr !== 0 ? (profDiff / Math.abs(prevFin.profitInr)) * 100 : null,
          previousMarginPct: prevMargin,
          revisedMarginPct: revMargin,
          marginDiffPp,
        };
        revisionDeltasByCanonicalIndex.set(latestRevised.rawIndex, delta);

        const affectedIds = sorted.map((g) => g.id).filter((x): x is string => x !== null);
        anomalies.push({
          id: `anom-revised_filing-${fy}-${affectedIds.join('-')}`,
          ruleCode: 'revised_filing',
          category: 'warning',
          severity: 'info',
          title: `Revised Accounts filing for FY ${fy}`,
          explanation: `FY ${fy} has an original filing (${immediatePrev.id}, filed ${immediatePrev.normalizedFiledDate}) and a revised filing (${latestRevised.id}, filed ${latestRevised.normalizedFiledDate}, ${delta.daysBetweenFilings ?? '?'} days later, note: "${revFin.note ?? 'Revised'}"). The revised filing is used as primary; the original is preserved as superseded history.`,
          detectionReason: `Multiple Accounts filings exist for FY ${fy} and ${latestRevised.id} explicitly carries revision note "${revFin.note ?? 'Revised'}".`,
          handlingDecision: `Selected ${latestRevised.id} as canonical FY ${fy} record and retained ${supersededIds.join(', ')} as superseded_revision with exact delta.`,
          affectsCalculations: true,
          calculationImpact: `FY ${fy} metrics reflect ${latestRevised.id} instead of ${immediatePrev.id}.`,
          verificationStatus: 'verified_from_source',
          affectedFilingIds: affectedIds,
          rawIndices: sorted.map((g) => g.rawIndex),
          financialYears: [fy],
          evidence: {
            previousFilingId: immediatePrev.id,
            revisedFilingId: latestRevised.id,
            daysBetweenFilings: delta.daysBetweenFilings,
            revenueDiffInr: revDiff,
            profitDiffInr: profDiff,
            marginDiffPp: marginDiffPp !== null ? Number(marginDiffPp.toFixed(4)) : null,
          },
        });
        continue;
      }
    }

    // No explicit revision evidence (or ambiguous order/tie) -> exclude from canonical calculations!
    const rawIndices = sorted.map((g) => g.rawIndex);
    const existingConflicts = conflictingRawIndicesByFy.get(fy) ?? [];
    conflictingRawIndicesByFy.set(fy, [...new Set([...existingConflicts, ...rawIndices])]);

    for (const item of sorted) {
      const entry = filings[item.rawIndex]!;
      entry.resolutionStatus = 'conflict_unresolved';
      entry.canonicalRepresentativeIndex = null;
      entry.resolutionReason = `Multiple differing Accounts filings exist for FY ${fy} without unambiguous revision evidence; excluded from canonical calculations.`;
    }

    const affectedIds = sorted.map((g) => g.id).filter((x): x is string => x !== null);
    anomalies.push({
      id: `anom-conflicting_accounts_no_revision_note-${fy}`,
      ruleCode: 'conflicting_accounts_no_revision_note',
      category: 'data_error',
      severity: 'high',
      title: `Unresolved conflicting Accounts for FY ${fy}`,
      explanation: `FY ${fy} has ${sorted.length} Accounts filings (${affectedIds.join(', ')}) without unambiguous revision evidence. Rather than blindly assuming the latest date wins, these figures are excluded from canonical calculations pending manual review.`,
      detectionReason: `Multiple Accounts filings share financial_year="${fy}" with no clear "Revised" marker or with ambiguous filing-date ordering.`,
      handlingDecision: 'Marked all affected filings as conflict_unresolved and excluded FY from canonical growth/margin metrics.',
      affectsCalculations: true,
      calculationImpact: `FY ${fy} excluded from canonical financial aggregates and YoY bridges.`,
      verificationStatus: 'unverified_requires_review',
      affectedFilingIds: affectedIds,
      rawIndices,
      financialYears: [fy],
      evidence: {
        filingCount: sorted.length,
        hasRevisionNote: hasRevisionEvidence,
      },
    });
  }

  return {
    filings,
    anomalies,
    revisionDeltasByCanonicalIndex,
    supersededIdsByCanonicalIndex,
    duplicateIndicesByCanonicalIndex,
    conflictingRawIndicesByFy,
  };
}
