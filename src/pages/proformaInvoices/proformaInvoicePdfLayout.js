export const PI_COLORS = {
  ink: [0, 0, 0],
  text: [20, 20, 20],
  body: [55, 55, 55],
  highlight: [255, 255, 0],
  muted: [110, 110, 110],
};

export const PI_LAYOUT = {
  left: 10,
  width: 190,
  right: 200,
  split: 115,
  infoLabelWidth: 30,
  pad: 2.2,
  lineWidth: 0.3,
  pageTop: 10,
  pageBottomMargin: 10,
};

export const PI_TERMS_METRICS = {
  lineHeight: 3.8,
  firstTextOffset: 9.8,
  contTextOffset: 5.5,
  bottomPad: 3.5,
  pageTop: PI_LAYOUT.pageTop,
  pageBottomMargin: PI_LAYOUT.pageBottomMargin,
};

export function amount(value) {
  return (Number(value) || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function longDate(value) {
  const d = value ? new Date(value) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function titleCase(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function safeFileName(value) {
  return String(value || 'proforma-invoice')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim();
}

export function buildPiInfoRows(pi) {
  const company = pi?.company || {};
  return [
    ['PI Date:', longDate(pi?.piDate)],
    ['PI No.:', pi?.piNumber || 'Draft'],
    ...(pi?.poNumber ? [['PO No.:', pi.poNumber]] : []),
    ['GST:', company.gstin],
  ];
}

export function termsChunkHeight(lineCount, showTitle, m = PI_TERMS_METRICS) {
  const offset = showTitle ? m.firstTextOffset : m.contTextOffset;
  return offset + Math.max(lineCount - 1, 0) * m.lineHeight + m.bottomPad;
}

function maxTermsLines(y, showTitle, pageBottom, m) {
  const offset = showTitle ? m.firstTextOffset : m.contTextOffset;
  const available = pageBottom - y - offset - m.bottomPad;
  if (available < 0) return 0;
  return Math.floor(available / m.lineHeight) + 1;
}

function trimTrailingBlanks(chunkLines) {
  let end = chunkLines.length;
  while (end > 0 && !String(chunkLines[end - 1]).trim()) end -= 1;
  return chunkLines.slice(0, end);
}

function skipLeadingBlanks(lines, cursor) {
  let i = cursor;
  while (i < lines.length && !String(lines[i]).trim()) i += 1;
  return i;
}

function buildTermsChunk(lines, cursor, y, showTitle, addPage, pageBottom, m) {
  const fit = Math.max(1, maxTermsLines(y, showTitle, pageBottom, m));
  const nextCursor = Math.min(cursor + fit, lines.length);
  const rawSlice = lines.slice(cursor, nextCursor);
  const chunkLines = nextCursor < lines.length ? trimTrailingBlanks(rawSlice) : rawSlice;
  if (chunkLines.length === 0) return { chunk: null, nextCursor };
  const textOffset = showTitle ? m.firstTextOffset : m.contTextOffset;
  return {
    nextCursor,
    chunk: {
      addPage,
      y,
      showTitle,
      textOffset,
      lines: chunkLines,
      height: termsChunkHeight(chunkLines.length, showTitle, m),
    },
  };
}

/**
 * Split Terms & Conditions lines into page-sized chunks starting right at `startY`
 * so long terms fill the space below Net Amount instead of jumping to Page 2.
 */
export function planTermsChunks(lines, startY, pageHeight, m = PI_TERMS_METRICS) {
  if (!Array.isArray(lines) || lines.length === 0) return [];
  const pageBottom = pageHeight - m.pageBottomMargin;
  const needsNewPage = maxTermsLines(startY, true, pageBottom, m) < Math.min(2, lines.length);
  let y = needsNewPage ? m.pageTop : startY;
  let addPage = needsNewPage;
  let cursor = 0;
  let showTitle = true;
  const chunks = [];
  while (cursor < lines.length) {
    if (!showTitle) cursor = skipLeadingBlanks(lines, cursor);
    if (cursor >= lines.length) break;
    const { chunk, nextCursor } = buildTermsChunk(lines, cursor, y, showTitle, addPage, pageBottom, m);
    if (chunk) {
      chunks.push(chunk);
      showTitle = false;
      addPage = true;
      y = m.pageTop;
    }
    cursor = nextCursor;
  }
  return chunks;
}
