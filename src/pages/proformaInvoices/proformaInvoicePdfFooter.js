import { PI_COLORS, PI_LAYOUT, PI_TERMS_METRICS, planTermsChunks, titleCase } from './proformaInvoicePdfLayout';
import { txt } from './proformaInvoicePdfHeader';

export function drawTermsSection(ctx, termsText, startY) {
  const cleaned = String(termsText || '').trim();
  if (!cleaned) return startY;
  const { doc, font, resetLines, pageHeight } = ctx;
  const { left, width, pad } = PI_LAYOUT;
  font('normal', 8.5);
  const termLines = doc.splitTextToSize(txt(cleaned), width - pad * 2);
  const chunks = planTermsChunks(termLines, startY, pageHeight);
  let y = startY;
  chunks.forEach((chunk) => {
    if (chunk.addPage) doc.addPage();
    resetLines();
    doc.rect(left, chunk.y, width, chunk.height);
    if (chunk.showTitle) {
      font('bold', 9);
      doc.text('Terms & Conditions:', left + pad, chunk.y + 5);
    }
    font('normal', 8.5);
    chunk.lines.forEach((line, index) => {
      doc.text(line, left + pad, chunk.y + chunk.textOffset + index * PI_TERMS_METRICS.lineHeight);
    });
    y = chunk.y + chunk.height;
  });
  return y;
}

function buildBankLines(ctx, bank) {
  const { doc, font } = ctx;
  const { split, right, pad } = PI_LAYOUT;
  const entries = [
    ['bold', bank.accountName],
    ['normal', bank.accountNo ? `A/C No.: ${bank.accountNo}` : ''],
    ['normal', bank.bankName ? `BANK NAME: ${bank.bankName}` : ''],
    ['normal', bank.ifsc ? `IFSC CODE: ${bank.ifsc}` : ''],
    ['normal', bank.branch ? `BRANCH: ${bank.branch}` : ''],
  ];
  return entries
    .filter(([, value]) => String(value || '').trim())
    .flatMap(([style, value]) => {
      font(style, style === 'bold' ? 9 : 8.5);
      return doc.splitTextToSize(txt(value), right - split - pad * 2).map((line) => [style, line]);
    });
}

export function drawAddressAndBank(ctx, pi, startY) {
  const { doc, font, resetLines, ensureSpace } = ctx;
  const { left, split, right, pad } = PI_LAYOUT;
  font('normal', 8.5);
  const destLines = doc.splitTextToSize(txt(pi.deliveryAddress) || '-', split - left - pad * 2);
  const bankLines = buildBankLines(ctx, pi.bank || {});
  const addressHeight = 10 + Math.max(destLines.length, bankLines.length) * 3.8 + 3;
  const y = ensureSpace(addressHeight, startY);
  resetLines();
  doc.rect(left, y, split - left, addressHeight);
  doc.rect(split, y, right - split, addressHeight);
  font('bold', 9);
  doc.text('Destination Address:', left + pad, y + 5);
  doc.text('Bank Details:', split + pad, y + 5);
  font('normal', 8.5);
  destLines.forEach((line, index) => doc.text(line, left + pad, y + 9.3 + index * 3.8));
  bankLines.forEach(([style, line], index) => {
    font(style, style === 'bold' ? 9 : 8.5);
    doc.text(line, split + pad, y + 9.3 + index * 3.8);
  });
  return y + addressHeight;
}

function buildSignOffRows(ctx, pi, valueWidth) {
  ctx.font('normal', 8.5);
  return [
    ['Prepared By', pi.preparedBy],
    ['Checked By', pi.checkedBy],
    ['Kindly Attention', pi.kindAttention],
    ['Remarks (If Any):', pi.remarks],
    ['Email:', pi.email],
  ].map(([label, value]) => {
    const lines = ctx.doc.splitTextToSize(txt(value), valueWidth);
    return { label, lines, height: Math.max(9, lines.length * 4 + 4.5) };
  });
}

export function drawSignOffSection(ctx, pi, startY) {
  const { doc, font, resetLines, ensureSpace } = ctx;
  const { left, split, right, pad } = PI_LAYOUT;
  const labelWidth = 34;
  const signRows = buildSignOffRows(ctx, pi, right - split - labelWidth - pad * 2);
  const signHeight = signRows.reduce((sum, row) => sum + row.height, 0);
  const y = ensureSpace(signHeight, startY);
  resetLines();
  doc.rect(left, y, split - left, signHeight);
  font('normal', 9);
  doc.text('Thanking you', left + pad, y + 8);
  doc.text(`For ${titleCase(pi.company?.name)}`, left + pad, y + signHeight - 4);
  let rowY = y;
  signRows.forEach((row) => {
    doc.rect(split, rowY, labelWidth, row.height);
    doc.rect(split + labelWidth, rowY, right - split - labelWidth, row.height);
    font('bold', 9);
    doc.text(row.label, split + pad, rowY + 5.3);
    font('normal', 8.5);
    row.lines.forEach((line, index) => doc.text(line, split + labelWidth + pad, rowY + 5.3 + index * 3.8));
    rowY += row.height;
  });
  return y + signHeight;
}

export function drawPageNumbers(ctx) {
  const { doc, font, pageHeight } = ctx;
  const pageCount = doc.getNumberOfPages();
  if (pageCount <= 1) return;
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    font('normal', 7, PI_COLORS.muted);
    doc.text(`Page ${i} of ${pageCount}`, PI_LAYOUT.right, pageHeight - 5, { align: 'right' });
  }
}
