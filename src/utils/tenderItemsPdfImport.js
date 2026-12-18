import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { nitTenderApi } from '../api/nitTenderApi';
import { selectScanPageNumbers, renderPdfPagesAsJpegs } from './pdfScanRender';

GlobalWorkerOptions.workerSrc = pdfWorker;

/** Reads every page's text layer as positioned tokens (PDF space, origin bottom-left). */
async function readPageTokens(pdf) {
  const pages = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    // eslint-disable-next-line no-await-in-loop
    const page = await pdf.getPage(pageNum);
    // eslint-disable-next-line no-await-in-loop
    const content = await page.getTextContent();
    const tokens = content.items
      .filter((item) => typeof item.str === 'string' && item.str.trim())
      .map((item) => ({
        text: item.str.replace(/\s+/g, ' ').trim(),
        x: item.transform[4],
        y: item.transform[5],
        width: item.width || 0,
        height: item.height || Math.abs(item.transform[3]) || 8,
      }));
    pages.push(tokens);
  }

  return pages;
}

/** Buckets tokens sharing a baseline into rows, top of the page first. */
function groupRows(tokens) {
  const sorted = [...tokens].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows = [];

  sorted.forEach((token) => {
    const last = rows[rows.length - 1];
    const tolerance = Math.max(2.5, token.height * 0.7);
    if (last && Math.abs(last.y - token.y) <= tolerance) {
      last.tokens.push(token);
    } else {
      rows.push({ y: token.y, tokens: [token] });
    }
  });

  rows.forEach((row) => row.tokens.sort((a, b) => a.x - b.x));
  return rows;
}

/** Joins tokens separated by less than a space-ish gap into one table cell. */
function toCells(row) {
  const cells = [];
  row.tokens.forEach((token) => {
    const last = cells[cells.length - 1];
    const gap = last ? token.x - last.endX : Infinity;
    if (last && gap <= Math.max(3, token.height * 0.9)) {
      last.text = `${last.text} ${token.text}`.replace(/\s+/g, ' ').trim();
      last.endX = Math.max(last.endX, token.x + token.width);
    } else {
      cells.push({ text: token.text, x: token.x, endX: token.x + token.width });
    }
  });
  return cells;
}

/**
 * Builds a column-aware plain-text dump so the AI can see table structure
 * (e.g. Item Desc | Item Qty | Advt. Value | Bid Amount).
 */
function pagesToAiText(pages) {
  return pages
    .map((tokens, pageIndex) => {
      if (!tokens.length) return '';
      const lines = groupRows(tokens).map((row) =>
        toCells(row)
          .map((cell) => cell.text)
          .join(' | ')
      );
      return `--- Page ${pageIndex + 1} ---\n${lines.join('\n')}`;
    })
    .filter(Boolean)
    .join('\n\n');
}

async function extractPdfPayload(file) {
  const data = await file.arrayBuffer();
  let pdf = null;
  try {
    pdf = await getDocument({ data, disableRange: true, disableStream: true }).promise;
    const pages = await readPageTokens(pdf);
    const text = pagesToAiText(pages);
    const scanPages = selectScanPageNumbers(pages, text);
    const images = scanPages.length ? await renderPdfPagesAsJpegs(pdf, scanPages) : [];
    return { text, images };
  } catch (err) {
    if (/password/i.test(err?.message || '')) {
      throw new Error('This PDF is password protected. Remove the password and try again.');
    }
    throw new Error('Could not open that PDF — it may be corrupt or password protected.');
  } finally {
    if (pdf && typeof pdf.destroy === 'function') {
      await pdf.destroy().catch(() => {});
    }
  }
}

function formatParsedResult(result, usedImages) {
  const items = Array.isArray(result.items) ? result.items : [];
  if (!items.length) {
    throw new Error('AI could not find any item rows in that PDF.');
  }

  const baseProvider = result.provider || 'ai';
  const usedOcr = Boolean(result.usedOcr || usedImages);
  return {
    items: items.map((item) => ({
      itemName: String(item.itemName || '').trim(),
      quantity: item.quantity ?? null,
      amount: item.amount ?? null,
    })),
    amountUnit: result.amountUnit || '',
    provider: usedOcr ? `${baseProvider} OCR` : baseProvider,
    usedOcr,
    columns: {
      itemName: true,
      quantity: items.some((item) => item.quantity != null),
      amount: items.some((item) => item.amount != null),
    },
  };
}

/**
 * Parses tender item rows from an uploaded PDF (digital text or scanned pages) using AI.
 * Returns { items: [{ itemName, quantity, amount }], amountUnit, columns, provider, usedOcr }.
 */
export async function parseTenderItemsPdf(file) {
  if (!file) throw new Error('No file selected.');
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) throw new Error('Please upload a PDF file.');

  const { text, images } = await extractPdfPayload(file);
  if (!text.trim() && !images.length) {
    throw new Error('Could not read text or page images from that PDF.');
  }

  try {
    const requestBody = images.length ? { text, images } : { text };
    const { data } = await nitTenderApi.parseItems(requestBody);
    return formatParsedResult(data?.data || {}, images.length > 0);
  } catch (error) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Could not extract items from that PDF with AI.';
    throw new Error(message);
  }
}
