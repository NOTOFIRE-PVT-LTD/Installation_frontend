export const MAX_SCAN_PAGES = 12;
const MIN_STAMP_ONLY_CHARS = 80;
const MIN_PAGE_TEXT_CHARS = 40;
const DEFAULT_MAX_DIMENSION = 1600;
const COMPACT_MAX_DIMENSION = 1150;
const DEFAULT_JPEG_QUALITY = 0.72;
const COMPACT_JPEG_QUALITY = 0.55;
const MAX_TOTAL_IMAGE_CHARS = 5_500_000;

function countPageChars(tokens = []) {
  return tokens.reduce(
    (sum, token) => sum + String(token?.text || '').replace(/\s+/g, '').length,
    0
  );
}

function hasTableRows(extractedText = '') {
  const tableLines = String(extractedText || '')
    .split('\n')
    .filter((line) => line.includes(' | ') && /\d/.test(line));
  return tableLines.length >= 4;
}

/**
 * Decides which 1-based PDF page numbers should be rendered as JPEG images for AI OCR.
 * Returns [] for normal digital PDFs with full selectable text.
 */
export function selectScanPageNumbers(pages = [], extractedText = '', maxPages = MAX_SCAN_PAGES) {
  if (!Array.isArray(pages) || pages.length === 0) return [];

  const charCounts = pages.map((tokens) => countPageChars(tokens));
  const totalChars = charCounts.reduce((sum, count) => sum + count, 0);

  if (totalChars < MIN_STAMP_ONLY_CHARS && !String(extractedText || '').includes(' | ')) {
    const count = Math.min(pages.length, maxPages);
    return Array.from({ length: count }, (_, idx) => idx + 1);
  }

  const lowTextPages = charCounts
    .map((count, idx) => (count < MIN_PAGE_TEXT_CHARS ? idx + 1 : null))
    .filter(Boolean);

  if (!lowTextPages.length) return [];

  const mostlyScanned = lowTextPages.length / pages.length >= 0.35;
  if (mostlyScanned || !hasTableRows(extractedText)) {
    return lowTextPages.slice(0, maxPages);
  }
  return [];
}

async function renderSinglePage(pdf, pageNum, { maxDimension, quality }) {
  const page = await pdf.getPage(pageNum);
  const canvas = document.createElement('canvas');
  try {
    const baseViewport = page.getViewport({ scale: 1 });
    const longestSide = Math.max(baseViewport.width || 1, baseViewport.height || 1);
    const scale = Math.min(2.0, Math.max(0.5, maxDimension / longestSide));
    const viewport = page.getViewport({ scale });

    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    if (typeof page.cleanup === 'function') page.cleanup();
  }
}

async function renderPageForBudget(pdf, pageNum, remainingBudget, opts) {
  const useCompact = remainingBudget < 900_000;
  const primaryOpts = useCompact
    ? { maxDimension: COMPACT_MAX_DIMENSION, quality: COMPACT_JPEG_QUALITY }
    : opts;

  let dataUrl = await renderSinglePage(pdf, pageNum, primaryOpts);
  if (dataUrl.length > remainingBudget && !useCompact) {
    dataUrl = await renderSinglePage(pdf, pageNum, {
      maxDimension: COMPACT_MAX_DIMENSION,
      quality: COMPACT_JPEG_QUALITY,
    });
  }
  return dataUrl.length <= remainingBudget ? dataUrl : null;
}

/**
 * Renders selected PDF pages to compressed JPEG data URLs while respecting payload budget.
 */
export async function renderPdfPagesAsJpegs(pdf, pageNumbers = [], opts = {}) {
  const maxTotalChars = opts.maxTotalChars ?? MAX_TOTAL_IMAGE_CHARS;
  const renderOpts = {
    maxDimension: opts.maxDimension ?? DEFAULT_MAX_DIMENSION,
    quality: opts.quality ?? DEFAULT_JPEG_QUALITY,
  };
  const images = [];
  let totalChars = 0;

  for (const pageNum of pageNumbers.slice(0, MAX_SCAN_PAGES)) {
    const remainingBudget = maxTotalChars - totalChars;
    if (remainingBudget < 80_000) break;

    try {
      // eslint-disable-next-line no-await-in-loop
      const dataUrl = await renderPageForBudget(pdf, pageNum, remainingBudget, renderOpts);
      if (!dataUrl) break;
      images.push(dataUrl);
      totalChars += dataUrl.length;
    } catch {
      // Skip a broken page and keep parsing remaining pages.
    }
  }

  return images;
}
