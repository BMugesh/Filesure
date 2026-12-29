import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { AlertTriangle, FileJson, RotateCcw, Upload, X } from 'lucide-react';

export const MAX_CUSTOM_JSON_BYTES = 5 * 1024 * 1024; // 5 MB client-side safety limit

export function CustomJsonModal({
  open,
  isCustomDataset,
  onClose,
  onLoadJson,
  onResetSample,
}: {
  open: boolean;
  isCustomDataset: boolean;
  onClose: () => void;
  onLoadJson: (rawText: string, sourceLabel: string) => void;
  onResetSample: () => void;
}) {
  const titleId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [readingFile, setReadingFile] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setLocalError(null);
    }
  }, [open]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so selecting the same file again re-triggers onChange
    e.target.value = '';
    if (!file) return;

    setLocalError(null);

    if (file.size === 0) {
      setLocalError(
        `"${file.name}" is empty (0 bytes). Please upload a JSON file containing company metadata and a filings array.`,
      );
      return;
    }

    if (file.size > MAX_CUSTOM_JSON_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      setLocalError(
        `"${file.name}" is ${mb} MB, which exceeds the 5 MB browser analysis limit. Please upload a smaller JSON dataset.`,
      );
      return;
    }

    const looksLikeJson =
      file.name.toLowerCase().endsWith('.json') ||
      file.type === 'application/json' ||
      file.type === 'text/json' ||
      file.type === '';

    if (!looksLikeJson) {
      setLocalError(
        `"${file.name}" does not look like a JSON file. Please select a .json file matching the filings format.`,
      );
      return;
    }

    setReadingFile(true);
    try {
      const text = await file.text();
      if (text.trim().length === 0) {
        setLocalError(
          `"${file.name}" only contains whitespace. Please upload a valid filings.json file.`,
        );
        return;
      }
      setPastedText('');
      onLoadJson(text, file.name);
      onClose();
    } catch {
      setLocalError(`Could not read "${file.name}". Please try selecting the file again.`);
    } finally {
      setReadingFile(false);
    }
  };

  const handleAnalyzePaste = () => {
    setLocalError(null);
    if (pastedText.trim().length === 0) {
      setLocalError(
        'Input is empty. Upload a .json file or paste JSON text matching the expected format below.',
      );
      return;
    }

    const byteLength = new TextEncoder().encode(pastedText).length;
    if (byteLength > MAX_CUSTOM_JSON_BYTES) {
      const mb = (byteLength / (1024 * 1024)).toFixed(2);
      setLocalError(
        `Pasted input is ${mb} MB, which exceeds the 5 MB browser analysis limit.`,
      );
      return;
    }

    onLoadJson(pastedText, 'Pasted JSON');
    setPastedText('');
    onClose();
  };

  const handleReset = () => {
    setLocalError(null);
    setPastedText('');
    onResetSample();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-xl border border-line bg-surface shadow-xl sm:max-w-xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold text-ink">
              Test your own company filings
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Upload a JSON file or paste raw JSON to see how FileSure handles valid, empty,
              malformed, or large datasets. Runs entirely in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="cursor-pointer rounded-md p-1.5 text-ink-faint transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* File Upload Area */}
          <div className="rounded-lg border border-dashed border-line-strong bg-subtle/40 p-4 text-center">
            <FileJson className="mx-auto h-6 w-6 text-navy" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-ink">Upload a filings JSON file</p>
            <p className="mt-0.5 text-xs text-ink-faint">
              Max 5 MB · <code className="font-mono">.json</code> format
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              aria-label="Upload filings JSON file"
              className="sr-only"
            />
            <button
              type="button"
              disabled={readingFile}
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-navy px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {readingFile ? 'Reading file…' : 'Choose filings.json'}
            </button>
          </div>

          {/* Paste JSON Alternative */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="custom-json-textarea"
                className="text-xs font-semibold uppercase tracking-wide text-ink-faint"
              >
                Or paste JSON directly
              </label>
              {pastedText && (
                <button
                  type="button"
                  onClick={() => {
                    setPastedText('');
                    setLocalError(null);
                  }}
                  className="cursor-pointer text-[11px] font-medium text-ink-faint hover:text-ink"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="custom-json-textarea"
              value={pastedText}
              onChange={(e) => {
                setPastedText(e.target.value);
                if (localError) setLocalError(null);
              }}
              rows={5}
              spellCheck={false}
              placeholder={'{\n  "company": "Example Private Limited",\n  "filings": []\n}'}
              className="w-full rounded-md border border-line-strong bg-surface p-3 font-mono text-xs leading-relaxed text-ink placeholder:text-ink-faint focus:border-navy focus:outline-none"
            />
          </div>

          {localError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-rose-border bg-rose-soft px-3 py-2.5 text-xs text-rose-ink"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{localError}</span>
            </div>
          )}

          {/* Expected JSON Format Reference */}
          <details className="rounded-md border border-line bg-subtle/40 px-3 py-2 text-xs">
            <summary className="cursor-pointer font-medium text-ink-muted hover:text-ink">
              Expected JSON format
            </summary>
            <pre className="mt-2 overflow-x-auto rounded border border-line bg-surface p-2.5 font-mono text-[11px] leading-relaxed text-ink">
              {`{
  "company": "Tarangini Packaging Private Limited",
  "note": "Optional dataset disclaimer",
  "filings": [
    {
      "id": "S1014",
      "form": "Accounts",
      "filed": "2017-10-28",
      "financial_year": "2016-17",
      "unit": "rupees",
      "revenue": 1840000,
      "profit": -310000
    }
  ]
}`}
            </pre>
            <p className="mt-2 text-[11px] text-ink-faint">
              Unknown form types and partially invalid records are preserved and flagged instead of
              crashing the analysis.
            </p>
          </details>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-subtle/30 px-5 py-3">
          <div>
            {isCustomDataset && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset to sample
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAnalyzePaste}
              className="cursor-pointer rounded-md bg-navy px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-navy-hover"
            >
              Analyze JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
