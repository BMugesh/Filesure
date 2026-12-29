// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import App from '../../App';
import { analyzeFilingsJson, analyzeParsedDataset } from '../../data';

const RAW_TEXT = fs.readFileSync(path.resolve(process.cwd(), 'filings.json'), 'utf8');

beforeAll(() => {
  // jsdom polyfills for Recharts ResponsiveContainer & scroll-spy
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  class IntersectionObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver =
    IntersectionObserverMock as unknown as typeof IntersectionObserver;
  URL.createObjectURL = vi.fn(() => 'blob:mock-json-url');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
});

describe('App UI states & interactive QA flows', () => {
  it('renders loading, empty company, and invalid JSON states', () => {
    const { rerender } = render(<App isLoading />);
    expect(screen.getByText(/Analyzing company filings/i)).toBeInTheDocument();

    const emptyAnalysis = analyzeParsedDataset({ company: 'Empty Co', filings: [] });
    rerender(<App initialAnalysis={emptyAnalysis} />);
    expect(screen.getByText(/Empty Co has no filing records/i)).toBeInTheDocument();

    const invalidAnalysis = analyzeFilingsJson('{ broken json');
    rerender(<App initialAnalysis={invalidAnalysis} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/Malformed JSON input/i);
  });

  it('renders no-anomaly state cleanly when dataset passes all checks', () => {
    const cleanAnalysis = analyzeParsedDataset({
      company: 'Spotless Clean Co',
      filings: [
        {
          id: 'C1',
          form: 'Accounts',
          filed: '2024-10-30',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: 100,
          profit: 10,
        },
        {
          id: 'C2',
          form: 'Annual return',
          filed: '2024-11-28',
          financial_year: '2023-24',
          shareholders: 2,
        },
      ],
    });
    expect(cleanAnalysis.anomalies).toHaveLength(0);
    render(<App initialAnalysis={cleanAnalysis} />);
    expect(screen.getByText(/No data-quality anomalies detected/i)).toBeInTheDocument();
  });

  it('switches display units consistently across KPIs and Executive Summary narrative', () => {
    const analysis = analyzeFilingsJson(RAW_TEXT);
    render(<App initialAnalysis={analysis} />);

    // Default is lakhs
    expect(screen.getAllByText(/₹1,124\.60 L/).length).toBeGreaterThan(0);

    // Switch to crores
    fireEvent.click(screen.getByRole('button', { name: '₹ Crores' }));
    expect(screen.getAllByText(/₹11\.25 Cr/).length).toBeGreaterThan(0);
    // Narrative headline synced too!
    expect(screen.getByRole('heading', { level: 2, name: /₹0\.18 Cr.*₹11\.25 Cr/ })).toBeInTheDocument();

    // Switch to exact INR
    fireEvent.click(screen.getByRole('button', { name: 'Exact ₹' }));
    expect(screen.getAllByText(/₹11,24,60,000/).length).toBeGreaterThan(0);
  });

  it('toggles hypothetical crores preview without altering default state', () => {
    const analysis = analyzeFilingsJson(RAW_TEXT);
    render(<App initialAnalysis={analysis} />);

    const toggle = screen.getByRole('button', { name: /Compare hypothetical crores/i });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText(/hyp\. ₹891\.00 L/)).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: /Hypothesis overlay: ON/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(/hyp\. ₹891\.00 L/)).toBeInTheDocument();
  });

  it('filters anomaly tabs, opens provenance drawer from collapsed card chip, and closes on Escape', () => {
    const analysis = analyzeFilingsJson(RAW_TEXT);
    render(<App initialAnalysis={analysis} />);

    fireEvent.click(screen.getByRole('tab', { name: /Data Errors/i }));
    expect(screen.getByText(/Loan repaid before registration/i)).toBeInTheDocument();
    expect(screen.getByText(/Duplicate filing record: S1081/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /All findings/i }));

    // Open S1239 provenance drawer directly via header chip
    const s1239Buttons = screen.getAllByRole('button', { name: /S1239/ });
    fireEvent.click(s1239Buttons[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveTextContent(/"unit": "lakhs"/);

    // Close via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('searches filings explorer and downloads exact original JSON bytes', () => {
    const analysis = analyzeFilingsJson(RAW_TEXT);
    render(<App initialAnalysis={analysis} />);

    const search = screen.getByLabelText(/Search original filings/i);
    fireEvent.change(search, { target: { value: 'S1081' } });
    expect(screen.getAllByText('Duplicate (excluded)').length).toBeGreaterThan(0);

    fireEvent.change(search, { target: { value: '' } });

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    fireEvent.click(screen.getByRole('button', { name: /Download Original JSON$/i }));
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalled();
    clickSpy.mockRestore();
  });

  it('handles empty paste, malformed JSON, wrong schema, empty company, and reset via upload modal', async () => {
    const analysis = analyzeFilingsJson(RAW_TEXT);
    render(<App initialAnalysis={analysis} />);

    // Open upload modal
    fireEvent.click(screen.getByRole('button', { name: /Upload custom JSON/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Empty paste -> inline error, stays in modal
    fireEvent.click(screen.getByRole('button', { name: /Analyze JSON/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Input is empty/i);

    // Malformed JSON -> InvalidJsonState
    fireEvent.change(screen.getByLabelText(/Or paste JSON directly/i), {
      target: { value: '{bad json' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze JSON/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Malformed JSON input/i);

    // Wrong schema from recovery button -> InvalidJsonState
    fireEvent.click(screen.getByRole('button', { name: /Try Another JSON/i }));
    fireEvent.change(screen.getByLabelText(/Or paste JSON directly/i), {
      target: { value: '{"foo":"bar"}' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Analyze JSON/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Invalid dataset envelope metadata/i);

    // Empty company filings via file upload -> EmptyCompanyState
    fireEvent.click(screen.getByRole('button', { name: /Try Another JSON/i }));
    const emptyCoFile = new File(
      [JSON.stringify({ company: 'Blank Corp', filings: [] })],
      'empty.json',
      { type: 'application/json' },
    );
    fireEvent.change(screen.getByLabelText(/Upload filings JSON file/i), {
      target: { files: [emptyCoFile] },
    });
    await waitFor(() => {
      expect(screen.getByText(/Blank Corp has no filing records/i)).toBeInTheDocument();
    });

    // Reset restores Tarangini sample
    fireEvent.click(screen.getByRole('button', { name: /Reset to Sample/i }));
    expect(screen.getByText('Tarangini Packaging Private Limited')).toBeInTheDocument();
  });

  it('rejects empty files, non-JSON files, oversized files, and handles large datasets safely', async () => {
    const analysis = analyzeFilingsJson(RAW_TEXT);
    render(<App initialAnalysis={analysis} />);

    fireEvent.click(screen.getByRole('button', { name: /Upload custom JSON/i }));

    // 0-byte file
    const zeroByte = new File([], 'zero.json', { type: 'application/json' });
    fireEvent.change(screen.getByLabelText(/Upload filings JSON file/i), {
      target: { files: [zeroByte] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/is empty \(0 bytes\)/i);

    // Non-JSON file
    const txtFile = new File(['hello world'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(screen.getByLabelText(/Upload filings JSON file/i), {
      target: { files: [txtFile] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/does not look like a JSON file/i);

    // Oversized > 5 MB file
    const hugeFile = {
      name: 'huge.json',
      type: 'application/json',
      size: 6 * 1024 * 1024,
      text: async () => '',
    } as unknown as File;
    fireEvent.change(screen.getByLabelText(/Upload filings JSON file/i), {
      target: { files: [hugeFile] },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(/exceeds the 5 MB/i);

    // Large valid dataset with very long company name (120 records)
    const longCompany = `Very Long Packaging Manufacturing & Distribution Holdings Private Limited ${'A'.repeat(160)}`;
    const largeFilings = Array.from({ length: 120 }, (_, i) => ({
      id: `L${1000 + i}`,
      form: 'Share allotment',
      filed: `2024-01-${String((i % 28) + 1).padStart(2, '0')}`,
      financial_year: null,
      shares: 100 + i,
      raised_inr: 100000,
    }));
    const largeFile = new File(
      [JSON.stringify({ company: longCompany, filings: largeFilings })],
      'large.json',
      { type: 'application/json' },
    );
    fireEvent.change(screen.getByLabelText(/Upload filings JSON file/i), {
      target: { files: [largeFile] },
    });
    await waitFor(() => {
      expect(screen.getByText(/Viewing custom dataset:/i)).toBeInTheDocument();
      expect(screen.getByText(/large\.json/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/120 records/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Show all 120 records/i })).toBeInTheDocument();

    // Reset back to original sample
    fireEvent.click(screen.getByRole('button', { name: /Reset to Tarangini sample/i }));
    expect(screen.getByText('Tarangini Packaging Private Limited')).toBeInTheDocument();
    expect(screen.queryByText(/Viewing custom dataset:/i)).not.toBeInTheDocument();
  });
});
