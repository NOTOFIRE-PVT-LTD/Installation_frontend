import autoTable from 'jspdf-autotable';
import { pdfText } from '../../utils/stationReportExport';
import { computePiTotals } from './piUtils';
import { PI_COLORS, PI_LAYOUT, amount, buildPiInfoRows } from './proformaInvoicePdfLayout';

export function txt(value) {
  if (value === null || value === undefined || value === '') return '';
  return pdfText(value);
}

export function createPdfContext(doc) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const font = (style, size, color = PI_COLORS.text) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const resetLines = () => {
    doc.setLineWidth(PI_LAYOUT.lineWidth);
    doc.setDrawColor(...PI_COLORS.ink);
  };
  const ensureSpace = (needed, y) => {
    if (y + needed <= pageHeight - PI_LAYOUT.pageBottomMargin) return y;
    doc.addPage();
    resetLines();
    return PI_LAYOUT.pageTop;
  };
  resetLines();
  return { doc, pageHeight, font, resetLines, ensureSpace };
}

export function drawTitleRow(ctx, y) {
  const { left, width } = PI_LAYOUT;
  ctx.doc.rect(left, y, width, 9);
  ctx.font('bold', 14, PI_COLORS.ink);
  ctx.doc.text('PROFORMA INVOICE', left + width / 2, y + 6.5, { align: 'center' });
  return y + 9;
}

function drawCompanyLogo(doc, logo, y, headerHeight) {
  if (!logo) return;
  const { split, right } = PI_LAYOUT;
  const markCenter = (split + right) / 2;
  // Fixed logo box (narrower than the artwork's own proportions) to match the company's PI letterhead.
  const props = doc.getImageProperties(logo);
  const w = Math.min(57, right - split - 8);
  const h = Math.min(16, headerHeight - 3);
  doc.addImage(logo, props.fileType || 'PNG', markCenter - w / 2, y + (headerHeight - h) / 2, w, h);
}

export function drawCompanyHeader(ctx, company, logo, y) {
  const { doc, font } = ctx;
  const { left, split, right } = PI_LAYOUT;
  font('bold', 13.5, PI_COLORS.ink);
  const nameLines = doc.splitTextToSize(txt(company.name).toUpperCase(), split - left - 6).slice(0, 2);
  font('bold', 8.5, PI_COLORS.ink);
  const addressLines = doc.splitTextToSize(txt(company.address), split - left - 6).slice(0, 3);
  const headerHeight = Math.max(19.5, 8 + nameLines.length * 5.5 + addressLines.length * 4);
  doc.rect(left, y, split - left, headerHeight);
  doc.rect(split, y, right - split, headerHeight);
  const leftCenter = (left + split) / 2;
  font('bold', 13.5, PI_COLORS.ink);
  nameLines.forEach((line, index) => doc.text(line, leftCenter, y + 7.5 + index * 5.5, { align: 'center' }));
  font('bold', 8.5, PI_COLORS.ink);
  const addressTop = y + 7.5 + nameLines.length * 5.5 + 1;
  addressLines.forEach((line, index) => {
    const lineY = addressTop + index * 4;
    doc.text(line, leftCenter, lineY, { align: 'center' });
    const lineWidth = doc.getTextWidth(line);
    doc.line(leftCenter - lineWidth / 2, lineY + 0.8, leftCenter + lineWidth / 2, lineY + 0.8);
  });
  drawCompanyLogo(doc, logo, y, headerHeight);
  return y + headerHeight;
}

export function drawPartyAndInfo(ctx, pi, y) {
  const { doc, font } = ctx;
  const { left, split, right, infoLabelWidth, pad } = PI_LAYOUT;
  const party = pi.party || {};
  const infoRows = buildPiInfoRows(pi);
  font('bold', 9);
  const partyLines = doc.splitTextToSize(txt(party.name), split - left - pad * 2);
  const toTextHeight = 12 + (partyLines.length + (party.gstin ? 1 : 0)) * 4.6;
  const toHeight = Math.max(infoRows.length * 7.3, toTextHeight);
  const infoRowHeight = toHeight / infoRows.length;
  doc.rect(left, y, split - left, toHeight);
  font('normal', 9);
  doc.text('To,', left + pad, y + 4.8);
  font('bold', 9);
  partyLines.forEach((line, index) => doc.text(line, left + pad, y + 10.5 + index * 4.6));
  if (party.gstin) doc.text(`GST :- ${txt(party.gstin)}`, left + pad, y + 10.5 + partyLines.length * 4.6);
  infoRows.forEach(([label, value], index) => {
    const rowY = y + index * infoRowHeight;
    doc.rect(split, rowY, infoLabelWidth, infoRowHeight);
    doc.rect(split + infoLabelWidth, rowY, right - split - infoLabelWidth, infoRowHeight);
    const baseline = rowY + infoRowHeight / 2 + 1.2;
    doc.text(label, split + pad, baseline);
    doc.text(txt(value), right - pad, baseline, { align: 'right' });
  });
  return y + toHeight;
}

function buildTotalRow(label, value) {
  const styles = { fontStyle: 'bold', fontSize: 9, fillColor: PI_COLORS.highlight, textColor: PI_COLORS.ink };
  return [
    { content: label, colSpan: 6, styles: { ...styles, halign: 'center' } },
    { content: amount(value), styles: { ...styles, halign: 'right' } },
  ];
}

function buildItemsBody(pi) {
  const items = pi.items || [];
  const totals = computePiTotals(pi);
  const gstRate = Number(pi.gstRate) || 0;
  const itemRows = items.length
    ? items.map((row, index) => [
        index + 1,
        txt(row.description),
        txt(row.modelNo),
        amount(row.qty),
        txt(row.unit),
        amount(row.rate),
        amount((Number(row.qty) || 0) * (Number(row.rate) || 0)),
      ])
    : [['', 'No items', '', '', '', '', '']];
  return [
    ...itemRows,
    buildTotalRow(`Total Value of Supply Excluding ${gstRate}% GST`, totals.totalExGst),
    buildTotalRow('Freight', totals.freight),
    buildTotalRow('Total Amount', totals.totalAmount),
    buildTotalRow(`GST ${gstRate}%`, totals.gstAmount),
    buildTotalRow('Net Amount To Be Received', totals.netAmount),
  ];
}

export function drawItemsTable(ctx, pi, y) {
  const { left, right, lineWidth } = PI_LAYOUT;
  autoTable(ctx.doc, {
    startY: y,
    margin: { left, right: 210 - right, top: 10, bottom: 10 },
    theme: 'grid',
    head: [['S.\nNo.', 'DESCRIPTION', 'Model No.', 'BOQ Qty', 'Unit', 'Basic Unit\nRate (INR)', 'Basic Amount\n(INR)']],
    body: buildItemsBody(pi),
    styles: {
      font: 'helvetica', fontSize: 8.5, cellPadding: { top: 1.5, bottom: 1.5, left: 2, right: 2 },
      textColor: PI_COLORS.body, lineColor: PI_COLORS.ink, lineWidth, valign: 'top',
    },
    headStyles: {
      fillColor: [255, 255, 255], textColor: PI_COLORS.ink, fontStyle: 'bold', fontSize: 9,
      halign: 'center', valign: 'middle', lineColor: PI_COLORS.ink, lineWidth,
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' }, 1: { halign: 'left' }, 2: { cellWidth: 22.5, halign: 'center' },
      3: { cellWidth: 18, halign: 'center' }, 4: { cellWidth: 12.5, halign: 'center' },
      5: { cellWidth: 27.5, halign: 'right' }, 6: { cellWidth: 27.5, halign: 'right' },
    },
  });
  return ctx.doc.lastAutoTable.finalY;
}
