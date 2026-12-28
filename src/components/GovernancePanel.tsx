import { AlertTriangle, Banknote, PieChart, Users } from 'lucide-react';
import type { CompanyAnalysis, MonetaryUnit } from '../data';
import { formatInr } from '../data';
import { formatDisplayDate, shortFyLabel } from '../utils/format';
import { FilingIdChip } from './ui/Badges';

export function GovernancePanel({
  analysis,
  displayUnit,
  onSelectFiling,
}: {
  analysis: CompanyAnalysis;
  displayUnit: MonetaryUnit;
  onSelectFiling: (id: string) => void;
}) {
  const { governance } = analysis;

  return (
    <section id="governance" className="scroll-mt-32 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-ink sm:text-lg">
          Governance, Equity & Debt
        </h2>
        <p className="text-xs text-ink-muted sm:text-sm">
          Board composition, shareholder continuity, capital raises, and loan lifecycle derived
          strictly from corporate event filings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Board of Directors */}
        <div className="flex flex-col rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-navy" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink">Board of Directors</h3>
          </div>
          <p className="mt-1 text-xs text-ink-faint">Current derived directors</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {governance.currentKnownDirectors.map((name) => (
              <span
                key={name}
                className="rounded-md border border-navy/20 bg-navy-soft px-2.5 py-1 text-xs font-medium text-navy"
              >
                {name}
              </span>
            ))}
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Recorded Changes
            </p>
            <ul className="space-y-2 text-xs">
              {governance.directorEvents.map((evt) => (
                <li
                  key={`${evt.rawIndex}-${evt.name}`}
                  className="flex items-start justify-between gap-2"
                >
                  <div>
                    <span className="font-medium text-ink">{evt.name}</span>{' '}
                    <span className="text-ink-muted">
                      {evt.action === 'appointed_at_incorporation'
                        ? 'appointed (incorporation)'
                        : evt.action === 'joined'
                          ? 'joined'
                          : 'exited'}
                    </span>
                    <div className="text-[11px] text-ink-faint tabular-nums">
                      {formatDisplayDate(evt.date)}
                    </div>
                  </div>
                  {evt.filingId && (
                    <FilingIdChip id={evt.filingId} onSelect={onSelectFiling} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Capital & Shareholders */}
        <div className="flex flex-col rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-navy" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink">Capital & Shareholders</h3>
          </div>

          <div className="mt-3 space-y-2.5">
            {governance.incorporation && (
              <div className="rounded-md border border-line bg-subtle/50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink">Incorporation Capital</span>
                  {governance.incorporation.filingId && (
                    <FilingIdChip
                      id={governance.incorporation.filingId}
                      onSelect={onSelectFiling}
                    />
                  )}
                </div>
                <div className="mt-1 text-base font-semibold text-ink tabular-nums">
                  {formatInr(governance.incorporation.capitalInr, displayUnit)}
                </div>
                <p className="mt-0.5 text-[11px] text-ink-faint">
                  {governance.incorporation.capitalTypeNote}
                </p>
              </div>
            )}

            {governance.shareAllotments.map((sa) => (
              <div key={sa.rawIndex} className="rounded-md border border-line bg-subtle/50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-ink">
                    Share Allotment ({formatDisplayDate(sa.date)})
                  </span>
                  {sa.filingId && <FilingIdChip id={sa.filingId} onSelect={onSelectFiling} />}
                </div>
                <div className="mt-1 text-base font-semibold text-ink tabular-nums">
                  {formatInr(sa.raisedInr, displayUnit)}{' '}
                  <span className="text-xs font-normal text-ink-muted">
                    ({sa.shares.toLocaleString('en-IN')} shares)
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-ink-faint">{sa.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Shareholder Count (from Annual Returns)
            </p>
            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-3">
              {governance.shareholderHistory.map((sh) => (
                <div
                  key={sh.fy}
                  className={`rounded border px-2 py-1.5 text-center text-[11px] tabular-nums ${
                    sh.shareholders !== null
                      ? 'border-line bg-surface'
                      : 'border-dashed border-line-strong bg-subtle/40 text-ink-faint'
                  }`}
                >
                  <div className="text-[10px] text-ink-faint">{shortFyLabel(sh.fy)}</div>
                  <div className="font-semibold text-ink">
                    {sh.shareholders !== null ? sh.shareholders : '—'}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-ink-faint">
              Dashes indicate missing Annual Returns — exact transition years between 2 and 5
              shareholders are not disclosed.
            </p>
          </div>
        </div>

        {/* Loan Lifecycle */}
        <div className="flex flex-col rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center gap-2">
            <Banknote className="h-4 w-4 text-navy" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink">Loan Lifecycle</h3>
          </div>
          <p className="mt-1 text-xs text-ink-faint">Registered debt & repayment records</p>

          <div className="mt-3 space-y-3">
            {governance.loans.map((loan) => {
              const isConflict = loan.status === 'conflicting_dates';
              return (
                <div
                  key={loan.id}
                  className={`rounded-md border p-3.5 text-xs ${
                    isConflict
                      ? 'border-rose-border bg-rose-soft/40'
                      : 'border-line bg-subtle/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{loan.lender}</span>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        isConflict
                          ? 'border-rose-border bg-surface text-rose-ink'
                          : loan.status === 'repaid'
                            ? 'border-teal/30 bg-teal-soft text-teal'
                            : 'border-amber-border bg-amber-soft text-amber-ink'
                      }`}
                    >
                      {isConflict && <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />}
                      {isConflict
                        ? 'Conflicting dates'
                        : loan.status === 'repaid'
                          ? 'Repaid'
                          : loan.status === 'unpaired_repayment'
                            ? 'Unpaired'
                            : 'No repayment filed'}
                    </span>
                  </div>

                  <div className="mt-1 text-lg font-semibold text-ink tabular-nums">
                    {formatInr(loan.amountInr, displayUnit)}
                  </div>

                  <div className="mt-3 space-y-2 border-t border-line/80 pt-2.5">
                    {loan.registered && (
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-ink">Registered</div>
                          <div className="text-[11px] text-ink-faint tabular-nums">
                            {formatDisplayDate(loan.registered.filedDate)}
                          </div>
                        </div>
                        <FilingIdChip id={loan.registered.filingId} onSelect={onSelectFiling} />
                      </div>
                    )}
                    {loan.repaid && (
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-ink">Repaid (as filed)</div>
                          <div
                            className={`text-[11px] tabular-nums ${
                              isConflict ? 'font-medium text-rose-ink' : 'text-ink-faint'
                            }`}
                          >
                            {formatDisplayDate(loan.repaid.filedDate)}
                          </div>
                        </div>
                        <FilingIdChip id={loan.repaid.filingId} onSelect={onSelectFiling} />
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">{loan.note}</p>
                </div>
              );
            })}
            {governance.loans.length === 0 && (
              <p className="text-xs italic text-ink-faint">No loan filings present.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
