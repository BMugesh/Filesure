import { useEffect, useMemo, useState } from 'react';
import {
  analyzeFilingsJson,
  getBundledRawJsonText,
  type CompanyAnalysis,
  type MonetaryUnit,
  type NormalizedFiling,
} from './data';
import { AnomalyCenter } from './components/AnomalyCenter';
import { CompanyTimeline } from './components/CompanyTimeline';
import { CustomJsonModal } from './components/CustomJsonModal';
import { ExecutiveSummary } from './components/ExecutiveSummary';
import { FilingsExplorer } from './components/FilingsExplorer';
import { FinancialCharts } from './components/FinancialCharts';
import { GovernancePanel } from './components/GovernancePanel';
import { Header, type NavSectionId } from './components/Header';
import { SourceDrawer } from './components/SourceDrawer';
import { EmptyCompanyState, InvalidJsonState, LoadingState } from './components/States';
import { downloadOriginalJson } from './utils/download';

export function App({
  initialAnalysis,
  isLoading = false,
}: {
  initialAnalysis?: CompanyAnalysis;
  isLoading?: boolean;
}) {
  const [customSource, setCustomSource] = useState<{
    rawText: string;
    label: string;
  } | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const analysis = useMemo(() => {
    if (customSource) return analyzeFilingsJson(customSource.rawText);
    if (initialAnalysis) return initialAnalysis;
    return analyzeFilingsJson(getBundledRawJsonText());
  }, [initialAnalysis, customSource]);

  const [displayUnit, setDisplayUnit] = useState<MonetaryUnit>('lakhs');
  const [showHypothesis, setShowHypothesis] = useState(false);
  const [selectedRecords, setSelectedRecords] = useState<NormalizedFiling[] | null>(null);
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const isCustomDataset = customSource !== null;

  const handleLoadCustomJson = (rawText: string, label: string) => {
    setCustomSource({ rawText, label });
    setShowHypothesis(false);
    setSelectedRecords(null);
    setActiveSection('overview');
  };

  const handleResetSample = () => {
    setCustomSource(null);
    setShowHypothesis(false);
    setSelectedRecords(null);
    setActiveSection('overview');
  };

  // Track active section while scrolling for subtle nav highlight
  useEffect(() => {
    const ids: NavSectionId[] = [
      'overview',
      'financials',
      'timeline',
      'anomalies',
      'governance',
      'explorer',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target.id as NavSectionId | undefined;
        if (top && ids.includes(top)) {
          setActiveSection(top);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.05, 0.25, 0.5] },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [analysis.ingestionStatus]);

  const handleDownload = () => {
    const filename = downloadOriginalJson(analysis.rawText, analysis.metadata.company);
    setDownloadNotice(`Saved ${filename}`);
    window.setTimeout(() => setDownloadNotice(null), 2600);
  };

  const handleSelectFilingId = (filingId: string) => {
    const matches = analysis.normalizedFilings.filter((f) => f.id === filingId);
    if (matches.length > 0) setSelectedRecords(matches);
  };

  const handleSelectRawIndex = (rawIndex: number) => {
    const match = analysis.normalizedFilings.find((f) => f.rawIndex === rawIndex);
    if (match) setSelectedRecords([match]);
  };

  const handleJumpToAnomalies = () => {
    document.getElementById('anomalies')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isLoading) return <LoadingState />;

  if (
    analysis.ingestionStatus === 'malformed_json' ||
    analysis.ingestionStatus === 'invalid_metadata'
  ) {
    return (
      <div className="min-h-screen bg-canvas">
        <InvalidJsonState
          anomalies={analysis.anomalies}
          onDownload={handleDownload}
          onUploadJson={() => setUploadOpen(true)}
          onResetSample={isCustomDataset ? handleResetSample : undefined}
        />
        <CustomJsonModal
          open={uploadOpen}
          isCustomDataset={isCustomDataset}
          onClose={() => setUploadOpen(false)}
          onLoadJson={handleLoadCustomJson}
          onResetSample={handleResetSample}
        />
      </div>
    );
  }

  if (analysis.ingestionStatus === 'empty') {
    return (
      <div className="min-h-screen bg-canvas">
        <EmptyCompanyState
          companyName={analysis.metadata.company}
          onDownload={handleDownload}
          onUploadJson={() => setUploadOpen(true)}
          onResetSample={isCustomDataset ? handleResetSample : undefined}
        />
        <CustomJsonModal
          open={uploadOpen}
          isCustomDataset={isCustomDataset}
          onClose={() => setUploadOpen(false)}
          onLoadJson={handleLoadCustomJson}
          onResetSample={handleResetSample}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Header
        analysis={analysis}
        activeSection={activeSection}
        onDownload={handleDownload}
        onOpenUpload={() => setUploadOpen(true)}
        downloadNotice={downloadNotice}
      />

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:space-y-12 sm:px-6 sm:py-8 lg:px-8">
        {isCustomDataset && (
          <div className="flex flex-col gap-2 rounded-lg border border-navy/20 bg-navy-soft px-4 py-2.5 text-xs text-navy sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 truncate">
              Viewing custom dataset: <strong className="font-semibold">{customSource.label}</strong>{' '}
              ({analysis.counts.rawRecords} records)
            </p>
            <button
              type="button"
              onClick={handleResetSample}
              className="shrink-0 cursor-pointer self-start rounded border border-navy/30 bg-surface px-2.5 py-1 text-xs font-medium text-navy transition-colors hover:bg-subtle sm:self-auto"
            >
              Reset to Tarangini sample
            </button>
          </div>
        )}

        <ExecutiveSummary
          analysis={analysis}
          displayUnit={displayUnit}
          onChangeDisplayUnit={setDisplayUnit}
          showHypothesis={showHypothesis}
          onToggleHypothesis={() => setShowHypothesis((v) => !v)}
          onSelectFiling={handleSelectFilingId}
          onJumpToAnomalies={handleJumpToAnomalies}
        />

        <FinancialCharts
          analysis={analysis}
          displayUnit={displayUnit}
          showHypothesis={showHypothesis}
          onSelectFiling={handleSelectFilingId}
        />

        <CompanyTimeline
          analysis={analysis}
          displayUnit={displayUnit}
          onSelectFiling={handleSelectFilingId}
        />

        <AnomalyCenter analysis={analysis} onSelectFiling={handleSelectFilingId} />

        <GovernancePanel
          analysis={analysis}
          displayUnit={displayUnit}
          onSelectFiling={handleSelectFilingId}
        />

        <FilingsExplorer
          analysis={analysis}
          displayUnit={displayUnit}
          onSelectRawIndex={handleSelectRawIndex}
          onDownload={handleDownload}
        />
      </main>

      <footer className="mt-8 border-t border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            {analysis.metadata.note ?? 'Deterministic filing intelligence prototype.'} All
            metrics are computed client-side from immutable source records.
          </p>
          <p className="font-mono text-[11px]">
            {analysis.counts.rawRecords} raw · {analysis.counts.uniqueFilingIds} unique IDs ·{' '}
            {analysis.anomalies.length} findings
          </p>
        </div>
      </footer>

      <SourceDrawer
        records={selectedRecords}
        anomalies={analysis.anomalies}
        onClose={() => setSelectedRecords(null)}
      />

      <CustomJsonModal
        open={uploadOpen}
        isCustomDataset={isCustomDataset}
        onClose={() => setUploadOpen(false)}
        onLoadJson={handleLoadCustomJson}
        onResetSample={handleResetSample}
      />
    </div>
  );
}

export default App;
