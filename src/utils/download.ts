export function slugifyCompanyFilename(companyName: string | null): string {
  const base = (companyName ?? 'company')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'company'}-original-filings.json`;
}

export function downloadOriginalJson(rawJsonText: string, companyName: string | null): string {
  const filename = slugifyCompanyFilename(companyName);
  const blob = new Blob([rawJsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
