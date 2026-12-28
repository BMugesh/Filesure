// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
});
